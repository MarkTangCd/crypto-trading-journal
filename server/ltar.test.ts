import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { LtarRecord } from "../drizzle/schema";
import { SLOT_IMAGE_MAX } from "@shared/const";
import { LTAR_MARKET_MAX } from "@shared/ltar";
import * as db from "./db";

const record: LtarRecord = {
  id: 1,
  userId: 1,
  market: "ES",
  tradingDay: "2026-12-01",
  rotationFactor: null,
  rotationFactorValue: null,
  rangeExtension: null,
  tails: null,
  compositeDay: null,
  overallIntent: null,
  intentComment: null,
  dayVolume: null,
  dayVolumeTrend: null,
  auctionAvgVolume: null,
  auctionAvgVolumeTrend: null,
  vaPosition: null,
  vah: null,
  poc: null,
  val: null,
  vaWidth: null,
  performanceComment: null,
  expectation: null,
  expectationVerdict: null,
  chartImageIds: [],
  createdAt: new Date(1000),
  updatedAt: new Date(1000),
};

const savedAt = new Date(9000);

vi.mock("./db", () => ({
  getPluginSettings: vi.fn(),
  setPluginEnabled: vi.fn(),
  countLtarRecords: vi.fn(),
  listLtarRecords: vi.fn(),
  listLtarMarkets: vi.fn(),
  getLtarRecordRow: vi.fn(),
  getPreviousLtarRecord: vi.fn(),
  findLtarRecord: vi.fn(),
  createLtarRecord: vi.fn(),
  updateLtarRecord: vi.fn(),
  addLtarChartImage: vi.fn(),
  removeLtarChartImage: vi.fn(),
  deleteLtarRecord: vi.fn(),
  getImageOwner: vi.fn(),
}));

describe("Plugin and LTAR Router", () => {
  const mockCtx: TrpcContext = {
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
    user: {
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: null,
      loginMethod: null,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
  };

  const caller = appRouter.createCaller(mockCtx);

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(db.getPluginSettings).mockResolvedValue([]);
    vi.mocked(db.setPluginEnabled).mockResolvedValue(["ltar"]);
    vi.mocked(db.countLtarRecords).mockResolvedValue(3);
    vi.mocked(db.getLtarRecordRow).mockResolvedValue(record);
    vi.mocked(db.getPreviousLtarRecord).mockResolvedValue(undefined);
    vi.mocked(db.findLtarRecord).mockResolvedValue(undefined);
    vi.mocked(db.createLtarRecord).mockResolvedValue({
      id: 2,
      existed: false,
    });
    vi.mocked(db.updateLtarRecord).mockResolvedValue(savedAt);
    vi.mocked(db.addLtarChartImage).mockResolvedValue([7]);
    vi.mocked(db.removeLtarChartImage).mockResolvedValue([]);
    vi.mocked(db.deleteLtarRecord).mockResolvedValue(true);
    vi.mocked(db.getImageOwner).mockResolvedValue({
      ownerKind: "ltar_record",
      ownerId: 1,
    });
  });

  describe("plugin", () => {
    it("state returns enabled ids and record counts", async () => {
      await expect(caller.plugin.state()).resolves.toEqual({
        enabledPluginIds: [],
        recordCounts: { ltar: 3 },
      });
      expect(db.getPluginSettings).toHaveBeenCalledWith(1);
      expect(db.countLtarRecords).toHaveBeenCalledWith(1);
    });

    it("setEnabled returns the enabled ids", async () => {
      await expect(
        caller.plugin.setEnabled({ pluginId: "ltar", enabled: true })
      ).resolves.toEqual(["ltar"]);
      expect(db.setPluginEnabled).toHaveBeenCalledWith(1, "ltar", true);
    });

    it("setEnabled rejects an unknown plugin id", async () => {
      await expect(
        caller.plugin.setEnabled({
          pluginId: "nope" as "ltar",
          enabled: true,
        })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      expect(db.setPluginEnabled).not.toHaveBeenCalled();
    });

    it("ltar procedures are not gated by the enabled state", async () => {
      vi.mocked(db.getPluginSettings).mockResolvedValue([]);
      await expect(caller.ltar.get({ id: 1 })).resolves.toBeDefined();
      expect(db.getPluginSettings).not.toHaveBeenCalled();
    });
  });

  describe("reads", () => {
    it("list normalises the market filter", async () => {
      vi.mocked(db.listLtarRecords).mockResolvedValue({
        rows: [],
        summary: { verified: 0, fulfilled: 0, partial: 0, failed: 0 },
      });
      await caller.ltar.list({ market: " es ", q: "gap" });
      expect(db.listLtarRecords).toHaveBeenCalledWith(1, {
        market: "ES",
        q: "gap",
      });
    });

    it("get returns the record with previous null when none", async () => {
      await expect(caller.ltar.get({ id: 1 })).resolves.toEqual({
        record,
        previous: null,
      });
      expect(db.getPreviousLtarRecord).toHaveBeenCalledWith(
        1,
        "ES",
        "2026-12-01"
      );
    });

    it("get returns NOT_FOUND for an unknown id", async () => {
      vi.mocked(db.getLtarRecordRow).mockResolvedValue(undefined);
      await expect(caller.ltar.get({ id: 99 })).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });
  });

  describe("create", () => {
    it("trims and uppercases the market", async () => {
      await expect(
        caller.ltar.create({ market: "  nq ", tradingDay: "2026-12-01" })
      ).resolves.toEqual({ id: 2, existed: false });
      expect(db.createLtarRecord).toHaveBeenCalledWith(1, "NQ", "2026-12-01");
    });

    it("passes through an existing record", async () => {
      vi.mocked(db.createLtarRecord).mockResolvedValue({
        id: 1,
        existed: true,
      });
      await expect(
        caller.ltar.create({ market: "ES", tradingDay: "2026-12-01" })
      ).resolves.toEqual({ id: 1, existed: true });
    });

    it.each(["", "   ", "x".repeat(LTAR_MARKET_MAX + 1)])(
      "rejects market %j with BAD_REQUEST",
      async market => {
        await expect(
          caller.ltar.create({ market, tradingDay: "2026-12-01" })
        ).rejects.toMatchObject({ code: "BAD_REQUEST" });
        expect(db.createLtarRecord).not.toHaveBeenCalled();
      }
    );

    it.each(["2026-2-01", "2026-02-30", "yesterday"])(
      "rejects trading day %j with BAD_REQUEST",
      async tradingDay => {
        await expect(
          caller.ltar.create({ market: "ES", tradingDay })
        ).rejects.toMatchObject({ code: "BAD_REQUEST" });
        expect(db.createLtarRecord).not.toHaveBeenCalled();
      }
    );
  });

  describe("update", () => {
    it("normalises the market and returns updatedAt", async () => {
      await expect(
        caller.ltar.update({ id: 1, market: " cl ", tails: "buyer" })
      ).resolves.toEqual({ updatedAt: savedAt });
      expect(db.updateLtarRecord).toHaveBeenCalledWith(1, 1, {
        market: "CL",
        tails: "buyer",
      });
    });

    it("accepts null to clear a field", async () => {
      await caller.ltar.update({ id: 1, expectationVerdict: null });
      expect(db.updateLtarRecord).toHaveBeenCalledWith(1, 1, {
        expectationVerdict: null,
      });
    });

    it.each([
      { tradingDay: "2026-02-30" },
      { market: " " },
      { rotationFactorValue: 1.5 },
      { dayVolume: -1 },
      { vah: 0 },
      { overallIntent: "up" as "higher" },
    ])("rejects %j with BAD_REQUEST", async patch => {
      await expect(
        caller.ltar.update({ id: 1, ...patch })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      expect(db.updateLtarRecord).not.toHaveBeenCalled();
    });

    it("rejects an out-of-order value area", async () => {
      await expect(
        caller.ltar.update({ id: 1, vah: 100, poc: 101, val: 99 })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      expect(db.updateLtarRecord).not.toHaveBeenCalled();
    });

    it("checks the value area against stored values", async () => {
      vi.mocked(db.getLtarRecordRow).mockResolvedValue({
        ...record,
        vah: 110,
        poc: 105,
        val: 100,
      });
      await expect(
        caller.ltar.update({ id: 1, val: 106 })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      await expect(caller.ltar.update({ id: 1, val: 105 })).resolves.toEqual({
        updatedAt: savedAt,
      });
    });

    it("allows a partial value area in any order", async () => {
      await expect(
        caller.ltar.update({ id: 1, vah: 90, val: 100 })
      ).resolves.toEqual({ updatedAt: savedAt });
    });

    it("maps a duplicate pair to CONFLICT", async () => {
      vi.mocked(db.updateLtarRecord).mockRejectedValue(
        new Error("UNIQUE constraint failed")
      );
      vi.mocked(db.findLtarRecord).mockResolvedValue(2);
      await expect(
        caller.ltar.update({ id: 1, tradingDay: "2026-12-02" })
      ).rejects.toMatchObject({ code: "CONFLICT" });
      expect(db.findLtarRecord).toHaveBeenCalledWith(1, "ES", "2026-12-02");
    });

    it("rethrows other write errors", async () => {
      vi.mocked(db.updateLtarRecord).mockRejectedValue(new Error("disk"));
      await expect(
        caller.ltar.update({ id: 1, tails: "none" })
      ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    });

    it("returns NOT_FOUND for an unknown id", async () => {
      vi.mocked(db.getLtarRecordRow).mockResolvedValue(undefined);
      await expect(
        caller.ltar.update({ id: 99, tails: "none" })
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
      expect(db.updateLtarRecord).not.toHaveBeenCalled();
    });
  });

  describe("chart images", () => {
    it("adds an image owned by the record", async () => {
      await expect(
        caller.ltar.addChartImage({ id: 1, imageId: 7 })
      ).resolves.toEqual({ imageIds: [7] });
      expect(db.addLtarChartImage).toHaveBeenCalledWith(1, 1, 7);
    });

    it.each([
      undefined,
      { ownerKind: "journal_entry" as const, ownerId: 1 },
      { ownerKind: "ltar_record" as const, ownerId: 2 },
    ])("rejects image owner %j with BAD_REQUEST", async owner => {
      vi.mocked(db.getImageOwner).mockResolvedValue(owner);
      await expect(
        caller.ltar.addChartImage({ id: 1, imageId: 7 })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      expect(db.addLtarChartImage).not.toHaveBeenCalled();
    });

    it("rejects a new image when the slot is full", async () => {
      const full = Array.from({ length: SLOT_IMAGE_MAX }, (_, i) => i + 100);
      vi.mocked(db.getLtarRecordRow).mockResolvedValue({
        ...record,
        chartImageIds: full,
      });
      await expect(
        caller.ltar.addChartImage({ id: 1, imageId: 7 })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
      expect(db.addLtarChartImage).not.toHaveBeenCalled();
    });

    it("returns NOT_FOUND for an unknown record", async () => {
      vi.mocked(db.getLtarRecordRow).mockResolvedValue(undefined);
      await expect(
        caller.ltar.addChartImage({ id: 99, imageId: 7 })
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
      vi.mocked(db.removeLtarChartImage).mockResolvedValue(undefined);
      await expect(
        caller.ltar.removeChartImage({ id: 99, imageId: 7 })
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
    });
  });

  describe("delete", () => {
    it("deletes the record or returns NOT_FOUND", async () => {
      await expect(caller.ltar.delete({ id: 1 })).resolves.toEqual({
        success: true,
      });
      expect(db.deleteLtarRecord).toHaveBeenCalledWith(1, 1);
      vi.mocked(db.deleteLtarRecord).mockResolvedValue(false);
      await expect(caller.ltar.delete({ id: 99 })).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });
  });
});
