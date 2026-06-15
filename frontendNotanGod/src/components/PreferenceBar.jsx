import { Globe2, Languages } from "lucide-react";
import { usePreferences } from "../context/PreferenceContext";

function PreferenceBar() {
  const { currencies, languages, currency, language, setCurrency, setLanguage } = usePreferences();

  return (
    <div className="preference-bar">
      <label>
        <Globe2 size={16} />
        <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
          {currencies.map((item) => (
            <option key={item.id} value={item.id}>{item.codigo}</option>
          ))}
        </select>
      </label>
      <label>
        <Languages size={16} />
        <select value={language} onChange={(event) => setLanguage(event.target.value)}>
          {languages.map((item) => (
            <option key={item.id} value={item.id}>{item.codigo}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default PreferenceBar;
