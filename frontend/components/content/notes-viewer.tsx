"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, BookOpen } from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import { UnderDevelopment } from "@/components/content/under-development";
import { A4DocumentSurface } from "@/features/docs/academic-doc-layout";

const STORAGE_KEY = "notes-viewer-preference";
type ViewMode = "textbook" | "web";
const EMPTY_SUB = () => () => {};

function readSavedViewMode(): ViewMode {
  if (typeof window === "undefined") return "textbook";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === "web" ? "web" : "textbook";
}

export function NotesViewer({ title, content }: { title: string; content: string }) {
  const isMounted = useSyncExternalStore(EMPTY_SUB, () => true, () => false);
  const storedMode = useSyncExternalStore(EMPTY_SUB, readSavedViewMode, () => "textbook" as ViewMode);
  const [overrideMode, setOverrideMode] = useState<ViewMode | null>(null);
  const viewMode = overrideMode ?? storedMode;

  if (!isMounted) return null;
  if (!content.trim()) return <UnderDevelopment />;

  const headings: string[] = [];
  const headingRegex = /^#{1,3}\s+(.+)$/gm;
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    headings.push(match[1]);
  }

  const toggleView = (mode: ViewMode) => {
    setOverrideMode(mode);
    localStorage.setItem(STORAGE_KEY, mode);
  };

  if (viewMode === "textbook") {
    return (
      <div className="space-y-6 print:space-y-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-xs text-muted-foreground mt-1">Textbook Format Â· Print Ready</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => toggleView("web")}>Web View</Button>
            <Button size="sm" variant="default" onClick={() => window.print()} className="gap-2">
              <FileDown className="h-4 w-4" />
              Print / PDF
            </Button>
          </div>
        </div>

        <A4DocumentSurface className="mt-0">
          <div className="space-y-8">
            <div className="text-center border-b-2 border-gray-300 pb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{title}</h1>
              <p className="text-gray-600 text-sm">Study Material Â· A4 Format</p>
            </div>

            {headings.length > 0 && (
              <nav className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Table of Contents</h2>
                <ol className="space-y-2 list-decimal list-inside">
                  {headings.map((heading, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      <span className="text-blue-600">{heading}</span>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="prose prose-sm dark:prose-invert max-w-none prose-blockquote:max-w-full prose-table:max-w-full prose-pre:max-w-full prose-ul:max-w-full prose-ol:max-w-full prose-img:max-w-full overflow-x-hidden">
              <MathMarkdown content={content} />
            </div>

            <div className="text-center border-t-2 border-gray-300 pt-6 mt-12 text-xs text-gray-500">
              <p>Verner Educational Platform</p>
            </div>
          </div>
        </A4DocumentSurface>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>{title}</CardTitle>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={() => toggleView("textbook")} className="gap-2">
            <BookOpen className="h-4 w-4" />
            Textbook
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-2">
            <FileDown className="h-4 w-4" />
            Print
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {headings.length > 0 && (
          <nav aria-label="Table of contents" className="mb-6">
            <h2 className="text-sm font-semibold uppercase text-muted-foreground mb-2">Contents</h2>
            <ul className="space-y-1">
              {headings.map((heading, idx) => (
                <li key={idx} className="text-sm">
                  <span className="text-primary hover:underline">{heading}</span>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="prose dark:prose-invert max-w-none">
          <MathMarkdown content={content} />
        </div>
      </CardContent>
    </Card>
  );
}

