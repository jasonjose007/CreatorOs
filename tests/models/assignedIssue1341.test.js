const mongoose = require("mongoose");

const modelCases = [
  ["vaultFile", "VaultFile", "userId", { originalName: "x", storedFilename: "fixture-file", size: 0, mimetype: "text/plain" }],
  ["upload", "Upload", "userId", { filename: "fixture", hfPath: "fixture", url: "https://example.test", size: 0, mimetype: "text/plain" }],
  ["scheduledContent", "ScheduledContent", "userId", { caption: "test", scheduledAt: new Date("2030-01-01"), timezone: "UTC" }],
];
for (const [path] of modelCases) require("../../model/" + path);
const id = () => new mongoose.Types.ObjectId();

describe("Schema ownership regression", () => {
  it.each(modelCases)("preserves hydrated owner for %s", (_path, name, field, data) => {
    const Model = mongoose.model(name);
    const owner = id();
    expect(Model.schema.path(field).options.immutable).toBe(true);
    const fresh = new Model({ ...data, [field]: owner });
    expect(fresh.validateSync()).toBeUndefined();
    const existing = Model.hydrate(fresh.toObject());
    existing[field] = id();
    expect(existing[field].equals(owner)).toBe(true);
  });
});

describe("Isolated MongoDB ownership regression", () => {
  it.each(modelCases)("preserves persisted owner for %s", async (_path, name, field, data) => {
    const Model = mongoose.model(name);
    const owner = id();
    const document = await Model.create({ ...data, [field]: owner });
    try {
      await Model.findByIdAndUpdate(document._id, { $set: { [field]: id() } }, { runValidators: true });
      const stored = await Model.findById(document._id).lean();
      expect(stored[field].equals(owner)).toBe(true);
    } finally {
      await Model.deleteOne({ _id: document._id });
    }
  });
});
