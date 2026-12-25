// Everything the chat is allowed to know, built from the same content the site shows.
import { journey, offers, projects, services, site } from "./content";

export const notes = [
  `Name: ${site.name}. Role: ${site.role}. Based in ${site.location}. Education: ${site.education}.`,
  `Contact: email ${site.email}, WhatsApp and phone ${site.phone}.`,
  "",
  "PROJECTS",
  ...projects.map((p) =>
    [
      `- ${p.name} (${p.domain}). ${p.summary}`,
      `  Work: ${p.work.join("; ")}.`,
      `  Result: ${p.result}`,
      `  Tools: ${p.tags.join(", ")}.${p.role ? ` Role: ${p.role}.` : ""}`,
    ].join("\n"),
  ),
  "",
  "WAYS TO WORK TOGETHER",
  ...offers.map((o) => `- ${o.title}: ${o.blurb}`),
  "",
  "SERVICES",
  ...services.map((s) => `- ${s.title}: ${s.blurb}`),
  "",
  "EXPERIENCE",
  ...journey.map((j) => `- ${j.when}, ${j.where}: ${j.what}`),
].join("\n");
