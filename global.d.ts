declare global {
  interface Window {
    // Optional third-party libraries (loose typing for globals loaded via script tags)
    _: unknown;
    $: typeof import("jquery");
    jQuery: typeof import("jquery");
    DataTable: unknown;
    Dropzone: unknown;
    VanillaCalendarPro: unknown;
  }
}

export {};