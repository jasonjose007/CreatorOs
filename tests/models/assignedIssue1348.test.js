const mongoose = require("mongoose");

const modelCases = [
  ["vaultFile", "VaultFile", "userId", { originalName: "x", storedFilename: "fixture-file", size: 0, mimetype: "text/plain" }],
  ["upload", "Upload", "userId", { filename: "fixture", hfPath: "fixture", url: "https://example.test", size: 0, mimetype: "text/plain" }],
];
for (const [path] of modelCases) require("../../model/" + path);
describe("File size validation", () => {
  it.each(modelCases)("rejects negative/nonfinite %s sizes, permits empty files", (_path, name, field, data) => {
    const Model = mongoose.model(name);
    const owner = new mongoose.Types.ObjectId();
    for (const bad of [-1, Infinity, NaN]) {
      expect(new Model({ ...data, [field]: owner, size: bad }).validateSync().errors.size).toBeDefined();
    }
    expect(new Model({ ...data, [field]: owner, size: 0 }).validateSync()).toBeUndefined();
  });
});
