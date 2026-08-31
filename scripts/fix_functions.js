const fs = require('fs');

let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// The original broken autocomplete useEffect is still there. We need to remove it.
const oldUseEffect = /useEffect\(\(\) => \{\s*if \(\!placesLib \|\| \!inputRef\.current\) return;\s*const autocomplete = new placesLib\.Autocomplete\([\s\S]*?\}, \[placesLib\]\);/;

const replacements = `const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setStartAddress(val);
    setExactOrigin(null);
    
    if (!val.trim() || !placesLib) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const service = new (placesLib as any).AutocompleteService();
      service.getPlacePredictions({ input: val }, (preds: any[], status: string) => {
        if (status === 'OK' && preds) {
          setSuggestions(preds);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      });
    } catch (err) {
      console.error("AutocompleteService failed", err);
    }
  };
  
  const handleSuggestionClick = (prediction: any) => {
    setStartAddress(prediction.description);
    setShowSuggestions(false);
  };`;

code = code.replace(oldUseEffect, replacements);

fs.writeFileSync('components/MapComponent.tsx', code);
