/* Settings for this CV; the renderer is ../assets/cv.js. */
window.CV_CONFIG = {
  file: "cv.yaml",

  /* Header fields from the YAML that are not shown on the web page. */
  hiddenFields: ["phone"],

  /* Keyword groups for the skill filter. An item gets a tag when any of the
     tag's patterns occurs in its text. */
  tagGroups: {
    "Domain": {
      "AUTOSAR": [/autosar/i, /microsar/i],
      "Bootloader / FBL": [/bootloader/i, /\bFBL\b/],
      "MCAL": [/\bMCAL\b/],
      "ECU Extracts": [/ECU extract/i],
      "DaVinci tooling": [/davinci/i],
      "Diagnostics (UDS)": [/\bUDS\b/],
      "Runtime & memory": [/runtime/i, /memory optimi/i],
      "Safety & quality": [/freedom from interference/i, /ISO ?26262/i, /ASPICE/i],
      "CDD": [/\bCDD\b/],
    },
    "OEM / Customer": {
      "BMW": [/\bBMW\b/],
      "Stellantis": [/stellantis/i],
      "Bosch": [/bosch/i],
      "Continental": [/continental/i],
    },
    "Role": {
      "Leadership": [/product owner/i, /project manager/i, /technical responsibility/i],
      "Customer support": [/support/i, /escalat/i],
      "Coaching & mentoring": [/coach/i, /mentor/i, /train/i],
      "Agile": [/agile/i],
    },
    "Software engineering": {
      "Agentic engineering": [/agentic/i],
    },
  },

  /* The figures under the header: fixed text, or a function of the
     experience entries so the figure stays current. */
  banner: [
    { value: jobs => `${yearsSince(jobs.map(j => j.start_date).sort()[0])}+`, label: "years in AUTOSAR" },
    { value: jobs => `${yearsSince((jobs.find(j => /vector/i.test(j.company)) || jobs[0]).start_date)}`, label: "years at Vector" },
    { value: "10", label: "engineers led" },
  ],
};
