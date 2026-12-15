import { describe, expect, it } from "vitest";
import { buildOrganizationJsonLd, ORGANIZATION_KNOWS_ABOUT } from "@/lib/organization-schema";
import { getPageDocument } from "@/lib/agent-content";
import { LEGAL } from "@/lib/legal";

const org = buildOrganizationJsonLd()["@graph"][0] as Record<string, unknown> as {
  address: Record<string, string>;
  contactPoint: Record<string, string>;
  knowsAbout: string[];
  "@id": string;
};

describe("Organization JSON-LD", () => {
  it("incluye una PostalAddress completa que coincide con el domicilio del aviso legal", () => {
    expect(org.address["@type"]).toBe("PostalAddress");
    for (const key of ["streetAddress", "postalCode", "addressLocality", "addressCountry"]) {
      expect(org.address[key]).toBeTruthy();
    }
    expect(LEGAL.domicilio).toContain(org.address.streetAddress);
    expect(LEGAL.domicilio).toContain(org.address.postalCode);
  });

  it("incluye contactPoint con email y contactType", () => {
    expect(org.contactPoint["@type"]).toBe("ContactPoint");
    expect(org.contactPoint.email).toBe("hola@yamato.digital");
    expect(org.contactPoint.contactType).toBeTruthy();
  });

  it("knowsAbout solo usa términos que aparecen en la home", () => {
    const home = getPageDocument("/")!.markdown;
    expect(org.knowsAbout).toEqual([...ORGANIZATION_KNOWS_ABOUT]);
    for (const term of ORGANIZATION_KNOWS_ABOUT) expect(home).toContain(term);
  });

  it("es JSON serializable y WebSite apunta a la Organization por @id", () => {
    const graph = JSON.parse(JSON.stringify(buildOrganizationJsonLd()))["@graph"];
    expect(graph[1].publisher["@id"]).toBe(org["@id"]);
  });
});
