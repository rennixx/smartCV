import {
  ExperienceItem,
  SkillsState,
  splitCommaList,
  type EducationItem,
  type PersonalInfo,
} from "@/lib/cv-data";

type AiSummaryInput = {
  language: "ku" | "en" | "ar";
  targetJob: string;
  personal: PersonalInfo;
  education: EducationItem[];
  experiences: ExperienceItem[];
  skills: SkillsState;
};

type AiExperienceInput = {
  language: "ku" | "en" | "ar";
  targetJob: string;
  experiences: ExperienceItem[];
  cvGoal?: string | null;
  writingStyle?: string | null;
  customInstructions?: string | null;
  priorityFocus?: string | null;
};

type AiSkillsInput = {
  language: "ku" | "en" | "ar";
  targetJob: string;
  experienceLevel?: string | null;
  skills: SkillsState;
  cvGoal?: string | null;
  writingStyle?: string | null;
  priorityFocus?: string | null;
};

async function callOpenAI(system: string, user: string): Promise<string | null> {
  const apiKey =
    process.env.GLM_API_KEY?.trim() ||
    process.env.ZAI_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim();
  const model =
    process.env.GLM_MODEL?.trim() ||
    process.env.ZAI_MODEL?.trim() ||
    process.env.OPENAI_MODEL?.trim() ||
    "glm-4.6";
  const baseUrl =
    process.env.GLM_BASE_URL?.trim() ||
    process.env.ZAI_BASE_URL?.trim() ||
    process.env.OPENAI_BASE_URL?.trim() ||
    "https://api.z.ai/api/paas/v4";
  if (!apiKey) return null;

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: system,
        },
        {
          role: "user",
          content: user,
        },
      ],
    }),
  });

  if (!response.ok) return null;
  const json = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string | Array<{ type?: string; text?: string }>;
      };
    }>;
  };
  const content = json.choices?.[0]?.message?.content;
  const text =
    typeof content === "string"
      ? content.trim()
      : Array.isArray(content)
        ? content
            .map((item) => item.text || "")
            .join("\n")
            .trim()
        : "";
  return text && text.length > 0 ? text : null;
}

function fallbackSummary(input: AiSummaryInput): string {
  const education = input.education[0];
  const hasExperience = input.experiences.some(
    (item) => item.jobTitle || item.companyName || item.responsibilities,
  );
  const skills = splitCommaList(input.skills.technical).slice(0, 4).join(", ");
  const city = input.personal.city ? `based in ${input.personal.city}` : "";

  if (input.language === "en") {
    if (hasExperience) {
      return `Reliable ${input.targetJob || "candidate"} ${city}. Brings practical experience and strong work habits, with clear focus on professional communication, teamwork, and consistent performance. Key strengths include ${skills || "adaptability and responsibility"}.`;
    }
    return `Motivated ${input.personal.experienceLevel || "beginner"} applying for ${
      input.targetJob || "new opportunities"
    } ${city}. Focused on learning quickly, communicating clearly, and delivering dependable results${
      education?.degree ? ` with a background in ${education.degree}` : ""
    }.`;
  }

  if (input.language === "ar") {
    return `مرشح ${input.targetJob || "وظيفة"} ملتزم وعملي ${city ? `(${city})` : ""}. يركز على العمل المهني والتعاون والتعلم السريع، ويعرض المعلومات بوضوح وصدق دون مبالغة.`;
  }

  return `${input.targetJob || "کارجوێک"}ی جدی و پشتبەستراو ${
    city ? `لە ${city}` : ""
  }. ئامادەی فێربوونی خێرا و کارکردنی تیمییە، بە شێوازێکی پیشەیی و راستگۆیانە خۆی ناساندووە.`;
}

function fallbackExperienceBullets(
  input: AiExperienceInput,
): Array<{ index: number; bullets: string[] }> {
  return input.experiences.map((item, index) => {
    const raw = [item.responsibilities, item.achievements]
      .filter(Boolean)
      .join(". ")
      .split(/[\n.;]+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 5);

    const bullets =
      raw.length > 0
        ? raw.map((line) =>
            input.language === "en"
              ? `Handled ${line.charAt(0).toLowerCase()}${line.slice(1)}`
              : line,
          )
        : input.language === "en"
          ? [
              `Supported daily ${item.jobTitle || "operations"} with consistent quality and professionalism.`,
              "Communicated clearly with teammates and customers to keep work organized.",
              "Completed assigned tasks on time while following workplace standards.",
            ]
          : [
              "ئەرکە ڕۆژانەکان بە کوالیتی باش ئەنجامدرا.",
              "پەیوەندی باش لەگەڵ تیم و کڕیاران پاراست.",
              "کارە سپێردراوەکان بە کاتی خۆی تەواو کرا.",
            ];

    return { index, bullets };
  });
}

function fallbackSkills(input: AiSkillsInput): SkillsState {
  const technical = new Set(splitCommaList(input.skills.technical));
  const soft = new Set(splitCommaList(input.skills.soft));
  const industry = new Set(splitCommaList(input.skills.industry));

  const target = input.targetJob.toLowerCase();
  if (target.includes("reception")) {
    technical.add("Microsoft Office");
    technical.add("Email communication");
    soft.add("Professional communication");
    industry.add("Front desk operations");
  } else if (target.includes("cash") || target.includes("sales")) {
    technical.add("POS systems");
    technical.add("Basic Excel");
    soft.add("Customer service");
    industry.add("Cash handling");
  } else if (target.includes("developer") || target.includes("software")) {
    technical.add("Git");
    technical.add("Problem solving");
    soft.add("Team collaboration");
    industry.add("Software development workflow");
  }

  if (soft.size === 0) {
    soft.add("Communication");
    soft.add("Time management");
    soft.add("Responsibility");
  }

  return {
    technical: Array.from(technical).join(", "),
    soft: Array.from(soft).join(", "),
    industry: Array.from(industry).join(", "),
  };
}

export async function generateSummary(input: AiSummaryInput): Promise<string> {
  const system =
    "You are a professional CV writing assistant. Use only provided facts. Never invent fake education, experience, certificates, skills, achievements, or numbers.";
  const user = `Generate a short professional summary in ${input.language}. Keep it to 2-3 sentences.\nInput:\n${JSON.stringify(
    input,
  )}`;
  return (await callOpenAI(system, user)) ?? fallbackSummary(input);
}

export async function generateExperienceBullets(
  input: AiExperienceInput,
): Promise<Array<{ index: number; bullets: string[] }>> {
  const system =
    "You rewrite CV experience bullets honestly. Never invent achievements, tools, or numbers.";
  const user = `For each experience item, return JSON array with fields {index:number, bullets:string[]}. language=${input.language}. targetJob=${input.targetJob}. cvGoal=${input.cvGoal || ""}. writingStyle=${input.writingStyle || ""}. customInstructions=${input.customInstructions || ""}. priorityFocus=${input.priorityFocus || ""}\nexperiences=${JSON.stringify(
    input.experiences,
  )}`;
  const raw = await callOpenAI(system, user);
  if (raw) {
    try {
      const cleaned = raw.replace(/^```json/, "").replace(/^```/, "").replace(/```$/, "");
      const parsed = JSON.parse(cleaned) as Array<{ index: number; bullets: string[] }>;
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return fallbackExperienceBullets(input);
    }
  }
  return fallbackExperienceBullets(input);
}

export async function generateSkillsSuggestions(input: AiSkillsInput): Promise<SkillsState> {
  const system =
    "You suggest realistic skills for CVs. Keep beginner-friendly when experience is low. Do not exaggerate.";
  const user = `Return JSON object with keys technical, soft, industry in ${input.language}. targetJob=${input.targetJob}. experienceLevel=${input.experienceLevel}. cvGoal=${input.cvGoal || ""}. writingStyle=${input.writingStyle || ""}. priorityFocus=${input.priorityFocus || ""}. currentSkills=${JSON.stringify(
    input.skills,
  )}`;
  const raw = await callOpenAI(system, user);
  if (raw) {
    try {
      const cleaned = raw.replace(/^```json/, "").replace(/^```/, "").replace(/```$/, "");
      const parsed = JSON.parse(cleaned) as SkillsState;
      if (parsed && typeof parsed === "object") {
        return {
          technical: parsed.technical || "",
          soft: parsed.soft || "",
          industry: parsed.industry || "",
        };
      }
    } catch {
      return fallbackSkills(input);
    }
  }
  return fallbackSkills(input);
}
