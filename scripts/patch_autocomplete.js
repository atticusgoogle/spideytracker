const fs = require('fs');

let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Replace the inputRef and useEffect for Autocomplete
const oldUseEffect = /const \[exactOrigin, setExactOrigin\] = useState<\{lat: number, lng: number\} \| null>\(null\);\s*useEffect\(\(\) => \{[\s\S]*?\}, \[placesLib\]\);/;

const newUseEffect = `const [exactOrigin, setExactOrigin] = useState<{lat: number, lng: number} | null>(null);
  
  const [suggestions, setSuggestions] = useState<any[]>([]);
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
      const service = new placesLib.AutocompleteService();
      service.getPlacePredictions({ input: val }, (preds, status) => {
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

code = code.replace(oldUseEffect, newUseEffect);

// Replace the input box in the JSX with the input + dropdown
const oldInput = /<input \s*ref=\{inputRef\}\s*className="tracker-input"\s*type="text" \s*value=\{startAddress\}\s*onChange=\{\(e\) => \{\s*setStartAddress\(e\.target\.value\);\s*setExactOrigin\(null\);\s*\}\}\s*placeholder="ENTER STARTING POINT\.\.\."\s*\/>/;

const newInput = `<div style={{ position: 'relative' }}>
              <input 
                className="tracker-input"
                type="text" 
                value={startAddress}
                onChange={handleInputChange}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                placeholder="ENTER STARTING POINT..."
              />
              {showSuggestions && suggestions.length > 0 && (
                <div style={{
                  position: 'absolute',
                  bottom: '100%',
                  left: 0,
                  right: 0,
                  background: '#050A1F',
                  border: '1px solid #00E5FF',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  zIndex: 100,
                  marginBottom: '5px',
                  boxShadow: '0 -5px 15px rgba(0,229,255,0.2)'
                }}>
                  {suggestions.map((s, i) => (
                    <div 
                      key={i}
                      onClick={() => handleSuggestionClick(s)}
                      style={{
                        padding: '10px 12px',
                        color: '#E2E8F0',
                        fontSize: '12px',
                        cursor: 'pointer',
                        borderBottom: '1px solid rgba(0,229,255,0.1)',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,229,255,0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {s.description.toUpperCase()}
                    </div>
                  ))}
                </div>
              )}
            </div>`;

code = code.replace(oldInput, newInput);

fs.writeFileSync('components/MapComponent.tsx', code);
