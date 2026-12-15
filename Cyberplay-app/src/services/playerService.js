import { playerApi } from "./api";

export async function getPlayerProfile() {
  const data = await playerApi.getProfile();
  return data.player;
}