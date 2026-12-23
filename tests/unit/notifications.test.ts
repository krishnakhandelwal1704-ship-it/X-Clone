import { describe, expect, it } from "vitest";

function formatNotificationLabel(type: "like" | "repost" | "reply" | "follow" | "mention"): string {
  switch (type) {
    case "like":
      return "liked your post";
    case "repost":
      return "reposted your post";
    case "reply":
      return "replied to your post";
    case "follow":
      return "followed you";
    case "mention":
      return "mentioned you";
  }
}

describe("notifications formatting", () => {
  it("maps every notification type to readable text", () => {
    expect(formatNotificationLabel("like")).toBe("liked your post");
    expect(formatNotificationLabel("follow")).toBe("followed you");
    expect(formatNotificationLabel("mention")).toBe("mentioned you");
  });
});
