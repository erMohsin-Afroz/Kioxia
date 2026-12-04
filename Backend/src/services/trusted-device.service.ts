
import {
  createTrustedDevice,
  findTrustedDevice,
  updateTrustedDeviceLastUsed,
} from "../repositories/trusted-device.repository.js";

import {
  generateSessionToken,
  hashToken,
} from "../utils/token.util.js";

const TRUSTED_DEVICE_TTL_DAYS = 7;

export const verifyTrustedDevice = async (
  userId: string,
  rawToken?: string,
): Promise<boolean> => {
  if (!rawToken) return false;

  const device = await findTrustedDevice(userId, hashToken(rawToken));

  if (!device) return false;

  const updated = await updateTrustedDeviceLastUsed(device.id);

  return updated.count === 1;
};

export const registerTrustedDevice = async (input: {
  userId: string;
  deviceName?: string;
  userAgent?: string;
}): Promise<{
  rawToken: string;
  expiresAt: Date;
}> => {
  const rawToken = generateSessionToken();

  const expiresAt = new Date(
    Date.now() + TRUSTED_DEVICE_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  await createTrustedDevice({
    userId: input.userId,
    tokenHash: hashToken(rawToken),
    deviceName: input.deviceName,
    userAgent: input.userAgent,
    expiresAt,
  });

  return { rawToken, expiresAt };
};
