const mongoose = require("mongoose");
require("../../model/analyticsSnapshot");
const Snapshot = mongoose.model("AnalyticsSnapshot");
describe("Analytics metric validation", () => {
  it.each(["followers", "following", "totalPosts", "totalLikes", "totalComments", "totalViews", "engagementRate"])
    ("rejects invalid %s values", (field) => {
      const data = { creatorId: new mongoose.Types.ObjectId(), platform: "instagram" };
      for (const bad of [-1, Infinity, NaN]) {
        expect(new Snapshot({ ...data, [field]: bad }).validateSync().errors[field]).toBeDefined();
      }
      expect(new Snapshot({ ...data, [field]: 0 }).validateSync()).toBeUndefined();
    });
  it("retains legitimate aggregate engagement above 100%", () => {
    expect(new Snapshot({ creatorId: new mongoose.Types.ObjectId(), platform: "instagram", engagementRate: 150 }).validateSync()).toBeUndefined();
  });
});
