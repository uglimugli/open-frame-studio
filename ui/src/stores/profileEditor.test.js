import test from "node:test";
import assert from "node:assert/strict";
import { get } from "svelte/store";
import { profileEditor } from "./profileEditor.js";

// An L-shaped section 60 wide, 100 deep, lying as it would come from Onshape.
const lying = {
  id: "imported-onshape", name: "onshape", material: "unknown",
  width: 60, depth: 100, sightline: 48,
  crossSection: [[0, 0], [60, 0], [60, 20], [20, 20], [20, 100], [0, 100]],
  innerWalls: [[[5, 5], [10, 5], [10, 10]]],
};
const xy = () => get(profileEditor).vertices.map((v) => [v.x, v.y]);

test("a quarter turn clockwise swaps width and depth and keeps the section at the origin", () => {
  profileEditor.loadProfile(lying);
  assert.equal(profileEditor.rotate90(1), true);
  // the editor draws y upwards, so clockwise on screen turns +x towards -y
  assert.deepEqual(xy(), [[0, 60], [0, 0], [20, 0], [20, 40], [100, 40], [100, 60]]);
  assert.deepEqual(get(profileEditor).innerWalls, [[[5, 55], [5, 50], [10, 50]]]);
  const data = profileEditor.getExportData();
  assert.equal(data.width, 100);
  assert.equal(data.depth, 60);
  // the sightline estimated from the old width no longer holds
  assert.equal(data.sightline, 100);
});

test("anticlockwise undoes clockwise, and four turns bring the section back", () => {
  profileEditor.loadProfile(lying);
  profileEditor.rotate90(1);
  profileEditor.rotate90(-1);
  assert.deepEqual(xy(), lying.crossSection);
  for (let i = 0; i < 4; i++) profileEditor.rotate90(-1);
  assert.deepEqual(xy(), lying.crossSection);
});

test("a turn can be undone", () => {
  profileEditor.loadProfile(lying);
  profileEditor.rotate90(1);
  profileEditor.undo();
  assert.deepEqual(xy(), lying.crossSection);
});
