import { prisma } from "./prisma";

// Generate a random 6-character unique uppercase alphanumeric ID (e.g., DH789X, 7A9K3D)
export async function generateUniqueOrderId(): Promise<string> {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Removed confusing letters like O, 0, I, 1
  let isUnique = false;
  let orderId = "";

  while (!isUnique) {
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    orderId = result;

    const existing = await prisma.order.findUnique({
      where: { orderId },
      select: { id: true },
    });

    if (!existing) {
      isUnique = true;
    }
  }

  return orderId;
}
