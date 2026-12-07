# Security, Privacy & Legal Disclaimer Policy
# 資安政策、隱私保護與法律免責聲明

## 1. Scope & Demonstration Boundary (專案性質與示範邊界)

`EnterpriseDemo-SpeakUp-Mediation` is an **architectural reference implementation and open-source governance demonstration** maintained under the **Enterprise Demo Framework**.

`EnterpriseDemo-SpeakUp-Mediation` 為 **Enterprise Demo Framework** 旗下維護之**企業管治架構參考實作與開源示範專案**。

* **Sanitized Artifacts (全面脫敏):** All Tenant IDs, Form GUIDs, SharePoint URLs, and email addresses (`md@companydemo.com`, `hr.head@companydemo.com`) in this repository are synthetic placeholders.
* **No Real PII (零真實個資):** No real employee records, whistleblowing reports, or mediation transcripts are stored in or transmitted through this GitHub repository or its GitHub Pages interactive simulator.

## 2. Technical Security Controls (技術資安防禦控制)

1. **Zero-External-Request Strict Content Security Policy (零外連嚴格 CSP):**  
   The web portal enforces `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'` alongside `referrer="no-referrer"`. All status badges use local CSS rather than third-party badge servers, preventing external network calls and substantially mitigating inline script and Cross-Site Scripting (XSS) risks.
2. **Runtime Immutability & Input Allowlisting (執行期防篡改與輸入白名單):**  
   * **Read-Only i18n Dictionary:** Localization strings and UAT sandbox presets in `assets/js/i18n.js` are recursively locked via `Object.freeze()` (`deepFreeze`) to prevent runtime tampering.
   * **DOM XSS Mitigation & URL Allowlisting:** Interactive simulator outputs are rendered strictly via `textContent` (never `innerHTML`), and URL query parameters (`?lang=`, `?case=`) are validated against strict allowlists.
3. **Static Hosting Boundary & Edge Header Guidance (靜態託管平台邊界說明):**  
   Because GitHub Pages serves static files without customizable server-side HTTP response headers, directives valid only via HTTP headers (`frame-ancestors`, `Permissions-Policy`) are intentionally omitted from `<meta>` tags in accordance with W3C specifications to prevent browser console warnings. Organizations hosting this portal on enterprise edge infrastructure (e.g., Azure Static Web Apps, Cloudflare, or AWS CloudFront) should inject `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy` at the reverse-proxy layer.
4. **M365 Tenant Isolation Recommendations (企業部署資安基準):**  
   * **Broken Permission Inheritance:** `Boss_Only_Cases` must break inheritance from the parent SharePoint site, explicitly exclude HR personnel, and disable search indexing.
   * **Log Redaction:** Enable `Secure Outputs` on the Power Automate `Get response details` action to prevent plaintext whistleblowing payloads from appearing in run history logs.
   * **Anonymous Ingress:** Disable "Record name" and configure appropriate audience permissions on the whistleblowing intake form to prevent metadata leakage.

## 3. Legal & Professional Disclaimer (法律與專業責任免責聲明)

* **No Legal Advice (非法律意見):** The compliance mappings (ISO 37002, ISO 27001/27701, Hong Kong PDPO Cap. 486, Hong Kong Mediation Ordinance Cap. 620, and Non-AI regulatory scope-out assessments) provided in this repository are for **informational and architectural governance reference only** and do not constitute formal legal advice. Organizations adopting this architecture should consult qualified legal counsel and their Data Protection Officer (DPO) prior to production deployment.
* **Limitation of Liability (責任限制):** Released under the **MIT License**, the software and templates are provided *"AS IS"*, without warranty of any kind. The repository maintainers assume no liability for operational misconfigurations, permission inheritance errors, or regulatory non-compliance arising from third-party deployments.

## 4. Reporting Security Issues (資安漏洞回報)

If you identify any security vulnerability in the static web demonstration or schema templates, please open a confidential security advisory or issue in this repository (`EnterpriseDemo-SpeakUp-Mediation`).
