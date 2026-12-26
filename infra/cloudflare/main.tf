# Cloudflare edge as code (architecture phase 7).
#
#   cd infra/cloudflare
#   terraform init
#   terraform plan  -var-file=prod.tfvars
#   terraform apply -var-file=prod.tfvars
#
# Token scopes: Zone.WAF Edit, Zone.Cache Rules Edit, Zone.Config Rules Edit,
# Account.R2 Storage Edit. Never commit *.tfvars or state (see .gitignore).

terraform {
  required_version = ">= 1.6"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.40"
    }
  }
}

provider "cloudflare" {
  api_token = var.cloudflare_api_token
}

variable "cloudflare_api_token" {
  type      = string
  sensitive = true
}
variable "account_id" { type = string }
variable "zone_id" { type = string }
variable "r2_bucket_name" {
  type    = string
  default = "rn-curriculum-assets"
}
variable "r2_custom_domain" {
  description = "Public hostname for the R2 CDN, e.g. cdn.harindrasah.com.np"
  type        = string
  default     = ""
}
variable "notes_cdn_domain" {
  description = "Dedicated custom CDN hostname serving exported study notes from R2 (matches NOTES_CDN_BASE_URL)"
  type        = string
  default     = "notes.harindrasah.com.np"
}

# ── WAF: custom rules (managed OWASP/Cloudflare rulesets are enabled in the
#    dashboard on the free plan; these complement them) ─────────────────────
resource "cloudflare_ruleset" "waf_custom" {
  zone_id     = var.zone_id
  name        = "rn-waf-custom"
  description = "RN platform custom WAF rules"
  kind        = "zone"
  phase       = "http_request_firewall_custom"

  rules {
    description = "Block probes for secrets and server internals"
    expression  = "(http.request.uri.path contains \"/.env\") or (http.request.uri.path contains \"/.git\") or (http.request.uri.path contains \"wp-login\") or (http.request.uri.path contains \"/phpmyadmin\")"
    action      = "block"
    enabled     = true
  }

  # NOTE: no challenge rules on /api/* — the native Android app cannot solve
  # interactive challenges. Abuse on API paths is handled by rate limits.

  rules {
    description = "Metrics endpoint is never public"
    expression  = "http.request.uri.path eq \"/metrics\""
    action      = "block"
    enabled     = true
  }
}

# ── Edge rate limiting (first line; the Redis limiter in the API is the second) ─
resource "cloudflare_ruleset" "rate_limit" {
  zone_id     = var.zone_id
  name        = "rn-rate-limit"
  description = "Edge rate limits"
  kind        = "zone"
  phase       = "http_ratelimit"

  rules {
    description = "Auth brute-force guard"
    expression  = "starts_with(http.request.uri.path, \"/api/auth/login\") or starts_with(http.request.uri.path, \"/api/v1/auth/login\")"
    action      = "block"
    enabled     = true
    ratelimit {
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = 60
      requests_per_period = 20
      mitigation_timeout  = 600
    }
  }
}

# ── Cache rules: immutable assets + public curriculum data at the edge,
#    never cache API or authenticated HTML ──────────────────────────────────
resource "cloudflare_ruleset" "cache" {
  zone_id     = var.zone_id
  name        = "rn-cache-rules"
  description = "Geo-distributed edge caching"
  kind        = "zone"
  phase       = "http_request_cache_settings"

  rules {
    description = "Bypass API"
    expression  = "starts_with(http.request.uri.path, \"/api/\") or starts_with(http.request.uri.path, \"/ingest/\")"
    action      = "set_cache_settings"
    enabled     = true
    action_parameters {
      cache = false
    }
  }

  rules {
    description = "Immutable Next.js build assets"
    expression  = "starts_with(http.request.uri.path, \"/_next/static/\")"
    action      = "set_cache_settings"
    enabled     = true
    action_parameters {
      cache = true
      edge_ttl {
        mode    = "override_origin"
        default = 31536000
      }
      browser_ttl {
        mode = "respect_origin"
      }
    }
  }

  rules {
    description = "Public curriculum data and media (respect origin Cache-Control, else 1h)"
    expression  = "starts_with(http.request.uri.path, \"/data/\") or starts_with(http.request.uri.path, \"/materials/\") or starts_with(http.request.uri.path, \"/resources/\")"
    action      = "set_cache_settings"
    enabled     = true
    action_parameters {
      cache = true
      edge_ttl {
        mode    = "respect_origin"
        default = 3600
      }
      serve_stale {
        disable_stale_while_updating = false
      }
    }
  }

  # Single Cloudflare Cache Rule matching NOTES_CDN_BASE_URL/*
  rules {
    description = "Study notes R2 CDN (NOTES_CDN_BASE_URL/*) — respect origin Cache-Control"
    expression  = "(http.host eq \"${var.notes_cdn_domain}\")"
    action      = "set_cache_settings"
    enabled     = true
    action_parameters {
      cache = true
      edge_ttl {
        mode = "respect_origin"
      }
      browser_ttl {
        mode = "respect_origin"
      }
      serve_stale {
        disable_stale_while_updating = false
      }
    }
  }
}

# ── R2 object storage + CDN hostname for media, PDFs and syllabus manifests ─
resource "cloudflare_r2_bucket" "curriculum" {
  account_id = var.account_id
  name       = var.r2_bucket_name
  location   = "APAC"
}

# ── Load Balancer: health-checked origin failover + geo-steering ───────────
resource "cloudflare_load_balancer_monitor" "api_health" {
  account_id     = var.account_id
  type           = "https"
  method         = "GET"
  path           = "/api/health"
  interval       = 60
  timeout        = 5
  retries        = 2
  expected_codes = "200"
  description    = "Verner API health monitor"
}

resource "cloudflare_load_balancer_pool" "primary_pool" {
  account_id = var.account_id
  name       = "verner-primary-pool"
  monitor    = cloudflare_load_balancer_monitor.api_health.id

  origins {
    name    = "verner-edge-primary"
    address = "harindrasah.com.np"
    enabled = true
    weight  = 1
  }

  origins {
    name    = "verner-edge-secondary"
    address = "www.harindrasah.com.np"
    enabled = true
    weight  = 0.5
  }
}

resource "cloudflare_load_balancer" "api_lb" {
  zone_id          = var.zone_id
  name             = "api.harindrasah.com.np"
  fallback_pool_id = cloudflare_load_balancer_pool.primary_pool.id
  default_pool_ids = [cloudflare_load_balancer_pool.primary_pool.id]
  steering_policy  = "dynamic_latency"
  proxied          = true
  description      = "Latency-steered Cloudflare Load Balancer for Verner web & Android"
}

output "r2_bucket" {
  value = cloudflare_r2_bucket.curriculum.name
}
output "r2_cdn_hint" {
  value = var.r2_custom_domain == "" ? "Attach a custom domain to the bucket in R2 > Settings, then set R2_PUBLIC_BASE_URL." : "https://${var.r2_custom_domain}"
}
