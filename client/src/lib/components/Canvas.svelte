<script>
  import { Play, Square } from 'lucide-svelte';
  import { onDestroy } from 'svelte';

  let {
    currentWaypoints = [],
  } = $props();

  let canvasWidth = $state(800);
  let canvasHeight = $state(600);
  let canvasOffset = $state(20);

  // Animation State
  let isPlaying = $state(false);
  let animationFrameId = $state(null);
  let startTime = $state(0);
  let trainPosition = $state(null);

  // Local implementation of the LERP math for 60fps rendering without network latency
  function calculateGlobalPosition(totalElapsedMs) {
    if (currentWaypoints.length < 2) return null;

    let accumulatedTime = 0;

    for (let i = 0; i < currentWaypoints.length - 1; i++) {
      const startNode = currentWaypoints[i];
      const endNode = currentWaypoints[i + 1];
      const segmentDuration = endNode.duration_ms;

      if (totalElapsedMs <= accumulatedTime + segmentDuration) {
        const localTime = (totalElapsedMs - accumulatedTime) / segmentDuration;
        return {
          x: startNode.x + (endNode.x - startNode.x) * localTime,
          y: startNode.y + (endNode.y - startNode.y) * localTime,
        };
      }
      accumulatedTime += segmentDuration;
    }

    const lastNode = currentWaypoints[currentWaypoints.length - 1];
    stopAnimation();
    return { x: lastNode.x, y: lastNode.y };
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;

    trainPosition = calculateGlobalPosition(elapsed);

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(animate);
    }
  }

  function toggleAnimation() {
    if (currentWaypoints.length < 2) return;

    isPlaying = !isPlaying;
    if (isPlaying) {
      startTime = 0; // Reset timer
      animationFrameId = requestAnimationFrame(animate);
    } else {
      stopAnimation();
    }
  }

  function stopAnimation() {
    isPlaying = false;
    cancelAnimationFrame(animationFrameId);
  }

  onDestroy(() => {
    cancelAnimationFrame(animationFrameId);
  });
</script>

<div class="canvas-container">
  <div class="toolbar">
    <button class="btn-action" onclick={toggleAnimation} disabled={currentWaypoints.length < 2}>
      {#if isPlaying}
        <Square size={20} /> Stop
      {:else}
        <Play size={20} /> Play
      {/if}
    </button>
  </div>

  <svg
    viewBox="-{canvasOffset} -{canvasOffset} {canvasWidth + (canvasOffset * 2)} {canvasHeight + (canvasOffset * 2)}"
    preserveAspectRatio="xMidYMid meet"
  >
    {#each currentWaypoints as wp, i}
      {#if i < currentWaypoints.length - 1}
        <line
          x1={wp.x} y1={wp.y}
          x2={currentWaypoints[i+1].x} y2={currentWaypoints[i+1].y}
          stroke="#444" stroke-width="2" stroke-dasharray="10"
        />
      {/if}
    {/each}

    {#each currentWaypoints as wp}
      <circle cx={wp.x} cy={wp.y} r="6" fill="#00ffcc" />
      <text x={wp.x + 10} y={wp.y - 10} fill="white" font-size="12">P{wp.sort_order}</text>
    {/each}

    {#if trainPosition}
      <circle cx={trainPosition.x} cy={trainPosition.y} r="10" fill="#ff0055" />
    {:else if currentWaypoints.length > 0}
      <circle cx={currentWaypoints[0].x} cy={currentWaypoints[0].y} r="10" fill="#ff0055" />
    {/if}
  </svg>
</div>

<style>
  .canvas-container {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    background: #1a1a1a;
  }

  .toolbar {
    padding: 1rem;
    background: #222;
    border-bottom: 1px solid #333;
  }

  .btn-action {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: #333;
    color: white;
    border: 1px solid #555;
    cursor: pointer;
    border-radius: 4px;
  }

  .btn-action:disabled { opacity: 0.5; cursor: not-allowed; }

  svg { padding: 10px; }
</style>
