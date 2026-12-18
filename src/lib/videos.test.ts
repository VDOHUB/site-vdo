import { describe, expect, it } from "vitest";
import { VIDEO_BLOCOS, VIDEO_MAX_BYTES, getBloco, isPosterPathFor, isVideoPathFor, posterPath, validateVideoFile, videoPath, videoUrl } from "./videos";

const uuid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";

describe("videos", () => {
  it("blocos seguem os títulos do cliente e os formatos de cada marca", () => {
    const t = (m: string) => VIDEO_BLOCOS.find((b) => b.marca === m)!;
    expect(t("vdo-club").titulo).toBe("Muito além do networking");
    expect(t("vdo-club").formatos).toEqual(["vertical", "horizontal"]);
    expect(t("vdo-hub").titulo).toBe("Uma nova forma de trabalhar");
    expect(t("vdo-hub").formatos).toEqual(["vertical"]);
    expect(t("vdo-incorporadora").titulo).toBe("Oportunidades que ganham forma");
    expect(t("vdo-incorporadora").formatos).toEqual(["vertical", "horizontal"]);
    expect(t("viver-de-obra-educacao").titulo).toBe("A experiência de quem vive a obra");
    expect(t("viver-de-obra-educacao").formatos).toEqual(["vertical"]);
    expect(getBloco("x")).toBeUndefined();
  });

  it("valida tipo e tamanho (50 MB)", () => {
    expect(validateVideoFile({ type: "video/mp4", size: 1000 })).toEqual({ ok: true });
    expect(validateVideoFile({ type: "video/mp4", size: VIDEO_MAX_BYTES + 1 })).toMatchObject({ ok: false });
    expect(validateVideoFile({ type: "video/x-msvideo", size: 10 })).toMatchObject({ ok: false });
    expect(validateVideoFile({ type: "video/webm", size: 0 })).toMatchObject({ ok: false });
  });

  it("caminhos: só <marca>/<uuid>.<ext> da marca certa", () => {
    expect(videoPath("vdo-club", uuid, "video/mp4")).toBe(`vdo-club/${uuid}.mp4`);
    expect(isVideoPathFor("vdo-club", `vdo-club/${uuid}.mp4`)).toBe(true);
    expect(isVideoPathFor("vdo-hub", `vdo-club/${uuid}.mp4`)).toBe(false);
    expect(isVideoPathFor("vdo-club", `vdo-club/../x/${uuid}.mp4`)).toBe(false);
    expect(isVideoPathFor("vdo-club", `vdo-club/${uuid}.exe`)).toBe(false);
    expect(isPosterPathFor("vdo-club", posterPath("vdo-club", uuid, "image/webp"))).toBe(true);
    expect(isPosterPathFor("vdo-club", `vdo-club/${uuid}.webp`)).toBe(false);
  });

  it("URL pública neutraliza traversal", () => {
    expect(videoUrl("../a/./b.mp4")).toMatch(/\/storage\/v1\/object\/public\/videos\/a\/b\.mp4$/);
  });
});
