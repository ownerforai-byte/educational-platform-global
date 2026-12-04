# Build script for Classes 6-10 Platform Structure
# Executes all 6 levels systematically

$ErrorActionPreference = "Stop"
$repoRoot = "c:\Users\ASUS\Desktop\rn"
$frontendDir = Join-Path $repoRoot "frontend"
$contentDir = Join-Path $repoRoot "content\notes\concepts"

Write-Host "════════════════════════════════════════════════════════════════"
Write-Host "STARTING BUILD: Classes 6-10 Platform Structure"
Write-Host "════════════════════════════════════════════════════════════════"
Write-Host ""

# Classes to create
$classes = @(
    @{slug="class-6-notes"; num=6},
    @{slug="class-7-notes"; num=7},
    @{slug="class-8-notes"; num=8},
    @{slug="class-9-notes"; num=9},
    @{slug="class-10-notes"; num=10}
)

$subjects = @(
    @{slug="nepali"; name="Nepali"; num=""},
    @{slug="english"; name="English"; num=""},
    @{slug="mathematics"; name="Mathematics"; num=""},
    @{slug="science"; name="Science"; num=""},
    @{slug="social-studies"; name="Social Studies"; num=""}
)

$subdirs = @("concepts", "formula", "notes", "pyqs", "sets", "examples", "mindmap", "rails")

Write-Host "LEVEL 2: CREATING DIRECTORY STRUCTURE"
Write-Host "────────────────────────────────────────"

# Create class directories
foreach ($class in $classes) {
    $classDir = Join-Path $contentDir "class-$($class.num)"
    
    # Create subject directories
    foreach ($subject in $subjects) {
        $subjectDir = Join-Path $classDir "$($subject.slug)-$($class.num)"
        
        if (-not (Test-Path $subjectDir)) {
            New-Item -ItemType Directory -Path $subjectDir -Force | Out-Null
            Write-Host "✓ Created: $($subject.slug)-$($class.num)"
        }
        
        # Create dummy unit directories with subdirs
        # (We'll add real units after syllabus extension)
        $placeholderDir = Join-Path $subjectDir "placeholder"
        foreach ($subdir in $subdirs) {
            $fullPath = Join-Path $placeholderDir $subdir
            if (-not (Test-Path $fullPath)) {
                New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
            }
        }
    }
}

Write-Host ""
Write-Host "✅ Level 2 Complete: Directory structure created"
Write-Host ""

Write-Host "════════════════════════════════════════════════════════════════"
Write-Host "✅ DIRECTORIES CREATED SUCCESSFULLY"
Write-Host "════════════════════════════════════════════════════════════════"
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. LEVEL 1: Extend frontend/lib/core/syllabus.ts (manual - complex TypeScript)"
Write-Host "2. LEVEL 3-6: Create routes and pages (requires syllabus update first)"
Write-Host ""
