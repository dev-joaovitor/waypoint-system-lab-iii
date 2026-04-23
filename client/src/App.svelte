<script>
  import { onMount } from 'svelte';
  import api from './lib/api.js';
  import Canvas from './lib/components/Canvas.svelte';
  import PathModal from './lib/components/PathModal.svelte';
  import WaypointModal from './lib/components/WaypointModal.svelte';

  // Data
  let paths = $state([]);
  let currentWaypoints = $state([]);
  let selectedPathId = $state(null);
  let waypointData = $state({});

  // Error
  let error = $state(null);

  // Modals
  let isPathModalOpen = $state(false);
  let isWaypointModalOpen = $state(false);

  onMount(async () => {
    await loadPaths()
  });

  $effect(() => {
    if (selectedPathId) {
      loadWaypoints(selectedPathId);
    }
  })

  async function loadPaths() {
    try {
      paths = await api.getPaths();
    } catch (err) {
      error = err.message;
    }
  }

  async function loadWaypoints(pathId) {
    try {
      currentWaypoints = await api.getWaypoints(pathId);
    } catch (err) {
      error = err.message;
    }
  }

  async function updateWaypoint(id, data) {
    try {
      await api.updateWaypoint(id, data);
    } catch (err) {
      error = err.message;
    }
  }

  async function deleteWaypoint(id) {
    try {
      await api.deleteWaypoint(id);
    } catch (err) {
      error = err.message;
    }
  }

  async function deletePath(id) {
    await api.deletePath(id)
    await loadPaths()

    selectedPathId = paths?.[0] ?? null;
  }

  function handlePathCreated(newPath) {
    paths = [...paths, newPath];
    selectedPathId = newPath.id;
  }

  function handleWaypointSubmitted(newWaypoint) {
    if (newWaypoint.id) {
      const index = currentWaypoints.findIndex(wp => wp.id === newWaypoint.id);
      if (index !== -1) {
        currentWaypoints[index] = newWaypoint;
        return;
      }
    }
    currentWaypoints = [...currentWaypoints, newWaypoint];
    waypointData = {};
  }

  function openWaypointModal(newWaypointData) {
    isWaypointModalOpen = true;
    waypointData = newWaypointData;
  }

  function openPathModal() {
    isPathModalOpen = true;
  }
</script>

<main class="app-container">
  {#if error}
    <div class="error-banner">{error}</div>
  {/if}

  <PathModal
    bind:isOpen={isPathModalOpen}
    onPathCreated={handlePathCreated}
  />

  <WaypointModal
    bind:waypoint_data={waypointData}
    bind:isOpen={isWaypointModalOpen}
    onWaypointSubmitted={handleWaypointSubmitted}
  />

  <Canvas
    bind:paths
    bind:selectedPathId
    bind:currentWaypoints
    refreshWaypoints={loadWaypoints}
    {updateWaypoint}
    {deleteWaypoint}
    {deletePath}
    {openWaypointModal}
    {openPathModal}
  />
</main>

<style>
  :global(body) {
    margin: 0;
    font-family: system-ui, sans-serif;
    background-color: #1a1a1a;
    color: #ffffff;
  }

  .app-container {
    display: flex;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .error-banner {
    position: absolute;
    top: 0;
    width: 100%;
    background: #ff4444;
    color: white;
    text-align: center;
    padding: 0.5rem;
    z-index: 100;
  }
</style>
