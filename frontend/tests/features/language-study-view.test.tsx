import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageStudyView } from "@/features/syllabus/components/language-study-view";
import { LanguageExerciseSetView } from "@/features/syllabus/components/language-exercise-set-view";
import type { LanguageStudy } from "@/lib/content/schema/language-study";

const study: LanguageStudy = {
  kind: "literature",
  forms: ["कविता"],
  overview: "यो कविताले पुर्खाप्रतिको कृतज्ञता व्यक्त गर्छ।",
  dictionary: [
    { term: "पुर्खा", meaning: "हाम्रो अघिको पुस्तालाई जनाउने शब्द।", example: "पुर्खाको त्याग हाम्रो सम्झना हो।" },
  ],
  analysis: [
    { heading: "मूल भाव", explanation: "पुर्खाको साहस र त्यागप्रति आभार।", evidence: "पुर्खाले बाटो बनाए।" },
  ],
  workedExamples: [
    { title: "भाव पहिचान", steps: ["कविका शब्द पढ्नुहोस्।", "गुरुत्तुपूर्ण अर्थ छान्नुहोस्।"], takeaway: "साहस र कृतज्ञता जोडिएर वीर भाव बन्छ।" },
  ],
  exercises: {
    "bodh-abhyas": {
      id: "bodh-abhyas",
      title: "बोध र अभ्यास",
      devanagari: "बोध र अभ्यास",
      description: "पाठ बुझाइमा आधारित प्रश्नहरू।",
      questions: [
        {
          kind: "mcq",
          question: "कविताको मूल भाव के हो?",
          options: ["पुर्खाप्रतिको कृतज्ञता", "व्यापारको लाभ", "सहरको भीड"],
          answer: "A",
          explanation: "कविले पुर्खाको साहस र त्यागप्रति सम्मान व्यक्त गरेको छ।",
          marks: 1,
        },
        {
          kind: "written",
          question: "पुर्खाप्रतिको कृतज्ञता आज कसरी देखाउन सकिन्छ?",
          answer: "पुर्खको श्रम र मूल्यलाई सम्मान गरी उनीहरूको सिकाएको मूल्य अनुसार जीवन बाँच्न सकिन्छ।",
          explanation: "कृतज्ञता मात्र शब्दमा होइन, काम र व्यवहारमा देखिनुपर्छ।",
          marks: 2,
        },
      ],
    },
  },
};

describe("structured language study", () => {
  it("localizes lesson headings and links to the exercise overview", () => {
    render(<LanguageStudyView study={study} language="nepali" exercisesHref="/exercises" />);

    expect(screen.getByRole("heading", { name: "साहित्यिक रूप ध्यानपूर्वक पढ्नुहोस्" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "सरल भाषामा शब्द र अर्थ" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "व्याख्या र विश्लेषण" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "हल गरिएका उदाहरण" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "अभ्यास खोल्नुहोस्" })).toHaveAttribute("href", "/exercises");
    expect(screen.queryByText("Words and terms in simple language")).not.toBeInTheDocument();
  });

  it("renders written and MCQ questions with answers and explanations", () => {
    render(<LanguageExerciseSetView exerciseSet={study.exercises["bodh-abhyas"]} language="nepali" />);

    expect(screen.getByText("कविताको मूल भाव के हो?")).toBeInTheDocument();
    expect(screen.getByText("पुर्खाप्रतिको कृतज्ञता")).toBeInTheDocument();
    expect(screen.getAllByText("उत्तर:")).toHaveLength(2);
    expect(screen.getByText(/कविले पुर्खाको साहस र त्यागप्रति/)).toBeInTheDocument();
    expect(screen.getByText("1 अंक")).toBeInTheDocument();
    expect(screen.getByText("2 अंक")).toBeInTheDocument();
  });
});
