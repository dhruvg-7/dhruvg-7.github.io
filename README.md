# Content-Driven Portfolio Generator

A static, dynamic content-driven portfolio system supporting **multiple profile routes** from independent JSON files.

## How Multi-Routing Works

The architecture automatically resolves which JSON content file to load based on three simple mechanisms:

1. **HTML Entry Point (Recommended for clean URLs):**  
   - `index.html` → Loads `data/portfolio.json` (Backend Engineering Persona)
   - `product.html` → Loads `data/product_portfolio.json` (Technical Product Manager / APM Persona)
   - *To add a 3rd portfolio:* Create `data/yourname_portfolio.json` and a `yourname.html` containing:
     ```html
     <script>window.PORTFOLIO_DATA_PATH = 'data/yourname_portfolio.json';</script>
     ```

2. **URL Query Parameter:**  
   - `index.html?profile=product` → Loads `data/product_portfolio.json`
   - `index.html?profile=tpm` → Loads `data/tpm_portfolio.json`

3. **URL Path Match:**  
   - `/product` or `/product.html` → Loads `data/product_portfolio.json`

## Available Profiles

| Profile | Route | JSON File | Persona |
|---|---|---|---|
| **Default** | `index.html` or `/` | `data/portfolio.json` | Backend Engineer |
| **Product** | `product.html` or `?profile=product` | `data/product_portfolio.json` | Associate / Technical Product Manager |

## Folder Structure

```
portfolio/
├── index.html                    # Default entry point (Backend Engineer)
├── product.html                  # Product Manager entry point
├── css/
│   └── styles.css                # Visual design system & responsive layout
├── js/
│   ├── app.js                    # Multi-route JSON loader & state management
│   └── renderers.js              # Section-by-section DOM renderers
├── data/
│   ├── portfolio.json            # Backend engineering profile data
│   └── product_portfolio.json    # Product management profile data
└── assets/
    ├── Dhruv_Garg_Resume_APM.pdf # Downloadable APM resume
    └── Dhruv_Garg_Resume_TPM.pdf # Downloadable TPM resume
```

## Adding a New Portfolio in 3 Steps

1. Create `data/<name>_portfolio.json` with your custom profile content.
2. Create `<name>.html` by copying `product.html` and updating `window.PORTFOLIO_DATA_PATH = 'data/<name>_portfolio.json';`.
3. Open `<name>.html` or `index.html?profile=<name>` in your browser. Done!
