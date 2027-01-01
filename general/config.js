/* Settings for this CV; the renderer is ../assets/cv.js. */
window.CV_CONFIG = {
  file: "cv.yaml",

  /* Header fields from the YAML that are not shown on the web page. */
  hiddenFields: ["phone"],

  /* Keyword groups for the skill filter. An item gets a tag when any of the
     tag's patterns occurs in its text. */
  tagGroups: {
    "Engineering": {
      "Embedded software": [/embedded/i, /hardware drivers/i, /base software/i, /control unit/i],
      "Firmware updates": [/bootloader/i, /firmware update/i],
      "Performance": [/runtime/i, /memory optimi/i],
      "Functional safety & quality": [/ISO ?26262/i, /ASPICE/i, /safety/i],
      "Communication & diagnostics": [/diagnostic/i, /\bCAN\b/, /ethernet/i, /network simulator/i],
      "Simulation & testing": [/simulat/i, /emulat/i, /\btests?\b/i],
      "Configuration & tooling": [/configuration/i, /tools?\b/i],
    },
    "Role": {
      "Customer focus": [/customer/i],
      "Leadership": [/product owner/i, /project manager/i, /technical responsibility/i],
      "Coaching & mentoring": [/coach/i, /mentor/i, /train/i],
      "Agile": [/agile/i],
    },
    "Software engineering": {
      "Agentic engineering": [/agentic/i, /AI coding agents/i],
    },
  },

  /* The figures under the header: fixed text, or a function of the
     experience entries so the figure stays current. */
  banner: [
    { value: jobs => `${yearsSince(jobs.map(j => j.start_date).sort()[0])}+`, label: "years in embedded software" },
    { value: "~100", label: "customer cases a year" },
    { value: "10", label: "engineers led" },
  ],
};
