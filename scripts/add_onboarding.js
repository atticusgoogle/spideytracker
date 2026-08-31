const fs = require('fs');

let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Add state
code = code.replace(
  /const \[exactOrigin, setExactOrigin\] = useState<\{lat: number, lng: number\} \| null>\(null\);/,
  `const [exactOrigin, setExactOrigin] = useState<{lat: number, lng: number} | null>(null);\n  const [showOnboarding, setShowOnboarding] = useState(true);`
);

// Add JSX at the very end before the closing div
const onboardingJSX = `
      {/* ONBOARDING MODAL */}
      {showOnboarding && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(8px)'
        }}>
          <div className="tracker-panel chamfered" style={{ width: '500px', maxWidth: '90%', border: '1px solid rgba(240, 19, 30, 0.4)' }}>
            <div className="tracker-header" style={{ background: 'rgba(240, 19, 30, 0.9)' }}>
              SYSTEM INITIALIZATION
            </div>
            <div className="tracker-content" style={{ padding: '30px' }}>
              <h2 style={{ color: '#F0131E', marginTop: 0, letterSpacing: '2px', textTransform: 'uppercase', fontSize: '20px' }}>
                Welcome to Spidey Tracker
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
                This encrypted terminal allows you to log historical Spider-Man sightings and construct an optimal navigation manifest.
              </p>
              
              <div style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>1. INVESTIGATE PINS</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Click any location on the global map to view archive footage and satellite data.</div>
                </div>
                
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>2. LOG SIGHTINGS</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Add points of interest to your Tracking Manifest to build your route.</div>
                </div>
                
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>3. INITIATE TRACKING</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Enter your current location in the sidebar to generate an optimal walking route, exportable directly to your mobile device.</div>
                </div>
              </div>
              
              <button 
                className="tracker-btn primary"
                onClick={() => setShowOnboarding(false)}
                style={{ marginTop: '30px', fontSize: '14px' }}
              >
                [ ACKNOWLEDGE & START ]
              </button>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace(
  /    <\/div>\n  \);\n\}\n$/,
  onboardingJSX + `\n    </div>\n  );\n}\n`
);

fs.writeFileSync('components/MapComponent.tsx', code);
