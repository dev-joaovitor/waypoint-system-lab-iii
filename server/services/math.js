export const getGlobalPosition = (waypoints, totalElapsedMs) => {
  if (waypoints.length < 2) return null;

  let accumulatedTime = 0;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const startNode = waypoints[i];
    const endNode = waypoints[i + 1];
    const segmentDuration = endNode.duration_ms;

    // Check if the current time falls within this specific segment
    if (totalElapsedMs <= accumulatedTime + segmentDuration) {
      const localTime = (totalElapsedMs - accumulatedTime) / segmentDuration;


      return {
        x: startNode.x + (endNode.x - startNode.x) * localTime,
        y: startNode.y + (endNode.y - startNode.y) * localTime,
        segmentIndex: i
      };
    }

    accumulatedTime += segmentDuration;
  }

  // If time exceeds total duration, return the last point
  return waypoints[waypoints.length - 1];
};
