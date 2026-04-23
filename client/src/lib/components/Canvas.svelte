<script>
  import { Train, Trash2, Play, Square } from 'lucide-svelte';
  import { onDestroy } from 'svelte';

  let {
    paths = [],
    currentWaypoints = $bindable([]),
    selectedPathId = $bindable(null),
    openWaypointModal,
    openPathModal,
    updateWaypoint,
    deleteWaypoint,
    deletePath,
    refreshWaypoints,
  } = $props();

  // Path
  let selectedPath = $derived(paths.find(p => p.id === selectedPathId))

  // Canvas
  let canvasWidth = $state(800);
  let canvasHeight = $state(600);
  let canvasOffset = $state(20);
  let svgElement = $state();
  let draggingId = $state(null);
  let isDragging = $state(false);

  // Animation State
  let isPlaying = $state(false);
  let animationFrameId = $state(null);
  let startTime = $state(0);
  let trainPosition = $state(null);

  $effect(() => {
    if (paths.length) {
      selectedPathId = paths[0]?.id
    }
  })

  // LERP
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

  function getSVGCoordinates(event) {
    if (!svgElement) return { x: 0, y: 0 };

    const point = svgElement.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;

    const ctm = svgElement.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };

    const svgPoint = point.matrixTransform(ctm.inverse());

    return {
      x: Math.min(canvasWidth, Math.max(Math.round(svgPoint.x), 0)),
      y: Math.min(canvasHeight, Math.max(Math.round(svgPoint.y), 0)),
    };
  }

  function handleMouseDown(id) {
    draggingId = id;
    isDragging = false;
  }

  function handleMouseMove(event) {
    if (draggingId === null) return;

    isDragging = true;
    const { x, y } = getSVGCoordinates(event);

    const index = currentWaypoints.findIndex(wp => wp.id === draggingId);

    if (index !== -1) {
      currentWaypoints[index].x = x;
      currentWaypoints[index].y = y;
    }
  }

  async function handleMouseUp() {
    if (draggingId === null) return;

    const wp = currentWaypoints.find(wp => wp.id === draggingId);

    try {
      await updateWaypoint(wp.id, {
        x: Math.round(wp.x),
        y: Math.round(wp.y),
        duration_ms: wp.duration_ms,
        sort_order: wp.sort_order,
      });
    } catch (e) {
      console.log('Failed to sync drag update', err);
    } finally {
      draggingId = null;
    }
  }

  async function handleNewWaypoint(event) {
    if (!selectedPathId) return;

    if (isDragging) {
      isDragging = false;
      return;
    }

    const { x, y } = getSVGCoordinates(event);

    openWaypointModal({
      path_id: selectedPathId,
      x,
      y,
      sort_order: currentWaypoints.length + 1,
    })
  }

  async function handleDeleteWaypoint(id) {
    try {
      await deleteWaypoint(id);
      await refreshWaypoints(selectedPathId);
    } catch (e) {
      console.log("Error deleting waypoint", e);
    }
  }

  onDestroy(() => {
    cancelAnimationFrame(animationFrameId);
  });
</script>

<div class="canvas-container">
  <div class="toolbar">
    <label for="path-select">
      Active Path
      <select id="path-select" bind:value={selectedPathId}>
        <option value={null}>-- Select Path --</option>
        {#each paths as path}
          <option value={path.id}>{path.name}</option>
        {/each}
      </select>
    </label>

    <button class="btn-action" onclick={toggleAnimation} disabled={currentWaypoints.length < 2}>
      {#if isPlaying}
        <Square size={20} /> Stop
      {:else}
        <Play size={20} /> Play
      {/if}
    </button>

    {#if selectedPath}
      <span>{selectedPath.name}: {selectedPath.description}</span>
    {:else}
      <span>-</span>
    {/if}

    <button class="btn-action" onclick={openPathModal}>
      + New Path
    </button>
    <button class="btn-action" onclick={() => deletePath(selectedPathId)}>
      - Delete current path
    </button>
  </div>

  <svg
    visibility={selectedPathId ? "" : "hidden"}
    bind:this={svgElement}
    viewBox="-{canvasOffset} -{canvasOffset} {canvasWidth + (canvasOffset * 2)} {canvasHeight + (canvasOffset * 2)}"
    preserveAspectRatio="xMidYMid meet"
    tabindex="-1"
    role="grid"
    onkeydown={() => null}
    onclick={handleNewWaypoint}
    onmouseup={handleMouseUp}
    onmouseleave={handleMouseUp}
    onmousemove={handleMouseMove}
  >
    {#each currentWaypoints as wp, i}
      {#if i < currentWaypoints.length - 1}
        <line
          x1={wp.x} y1={wp.y}
          x2={currentWaypoints[i+1].x} y2={currentWaypoints[i+1].y}
          stroke="#444" stroke-width="2" stroke-dasharray="10"
        />
      {/if}
      {#if i > 0}
        <text
          class="waypoint-duration"
          x={wp.x + 5}
          y={wp.y + 20}
          fill="white"
          onclick={(e) => {
            e.stopPropagation();
            openWaypointModal(wp)
          }}
          font-size="15">
          {wp.duration_ms}ms
        </text>
      {/if}
    {/each}

    {#each currentWaypoints as wp}
      <circle
        class="waypoint-node"
        cx={wp.x}
        cy={wp.y}
        r={draggingId === wp.id ? "16" : "7"}
        fill={draggingId === wp.id ? "#e476d5" : "#00ffcc"}
        onmousedown={(e) => {
          e.stopPropagation();
          handleMouseDown(wp.id);
        }}
      />
      <text
        x={wp.x + 10}
        y={wp.y - 10}
        fill="white"
        font-size="16"
      >
        P{wp.sort_order} ({wp.x}, {wp.y})
      </text>
      <Trash2
        style="cursor:pointer;padding:10px;"
        onclick={(e) => {
          e.stopPropagation();
          handleDeleteWaypoint(wp.id)
        }}
        x={wp.x - 15}
        y={wp.y - 35}
        size={16}
        fill="transparent"
        color="#ff4444"
      />
    {/each}

    {#if trainPosition && isPlaying}
      <Train
        x={trainPosition.x}
        y={trainPosition.y}
        fill="#fff"
      />
    {:else if currentWaypoints.length > 0}
      <circle
        cx={currentWaypoints[0].x - 20}
        cy={currentWaypoints[0].y}
        r="10"
        fill="#ff0055"
      />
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
    display: flex;
    justify-content: space-evenly;
    align-items: center;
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

  svg {
    padding: 10px;
    background: #111;
    cursor: crosshair;
    width: 100%;
    height: 100%;
  }

  .waypoint-node {
    cursor: grab;
    transition: fill 0.2s;
  }

  .waypoint-node:active {
    cursor: grabbing;
  }

  .waypoint-duration {
    cursor: pointer;
  }
</style>
