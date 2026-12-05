export const toBoolean = (value: string) => {
  return value === "true";
};

/** Parses a rendered multiselect (`"a,b"`, or `"none"` when nothing is selected). */
export const toList = <T extends string>(value: string): T[] => {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is T => item !== "" && item !== "none");
};
