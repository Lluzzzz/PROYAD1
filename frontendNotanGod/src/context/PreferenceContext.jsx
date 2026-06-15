import { createContext, useContext, useEffect, useState } from "react";
import { currencyService, languageService } from "../services/catalogService";
import { normalizeList } from "../utils/formatters";

const PreferenceContext = createContext(null);

export function PreferenceProvider({ children }) {
  const [currencies, setCurrencies] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [currency, setCurrencyValue] = useState(localStorage.getItem("currency") || "");
  const [language, setLanguageValue] = useState(localStorage.getItem("language") || "");

  async function loadPreferences() {
    try {
      const [currencyData, languageData] = await Promise.all([
        currencyService.list(),
        languageService.list()
      ]);

      const nextCurrencies = normalizeList(currencyData);
      const nextLanguages = normalizeList(languageData);
      setCurrencies(nextCurrencies);
      setLanguages(nextLanguages);

      if (!currency && nextCurrencies[0]) {
        setCurrency(String(nextCurrencies[0].id));
      }

      if (!language && nextLanguages[0]) {
        setLanguage(String(nextLanguages[0].id));
      }
    } catch {
      setCurrencies([]);
      setLanguages([]);
    }
  }

  useEffect(() => {
    if (localStorage.getItem("access")) {
      loadPreferences();
    }
  }, []);

  function setCurrency(value) {
    setCurrencyValue(value);
    localStorage.setItem("currency", value);
  }

  function setLanguage(value) {
    setLanguageValue(value);
    localStorage.setItem("language", value);
  }

  return (
    <PreferenceContext.Provider value={{ currencies, languages, currency, language, setCurrency, setLanguage, reloadPreferences: loadPreferences }}>
      {children}
    </PreferenceContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferenceContext);
}
