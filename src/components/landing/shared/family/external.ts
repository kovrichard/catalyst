export function externalProps(external = false) {
  return external ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
