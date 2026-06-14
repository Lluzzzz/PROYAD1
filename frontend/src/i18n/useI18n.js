import { useEffect, useState } from "react";
import { dictionary } from "./dictionary";

export function useI18n() {
  const [lang, setLang] = useState(localStorage.getItem("lang") || "ES");
  useEffect(() => localStorage.setItem("lang", lang), [lang]);
  const t = (key) => dictionary[lang]?.[key] || dictionary.ES[key] || key;
  return { lang, setLang, t };
}
