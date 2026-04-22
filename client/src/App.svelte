<script>
  import { onMount } from 'svelte';
  import api from './lib/api.js';
  import Sidebar from './lib/components/Sidebar.svelte';
  import Canvas from './lib/components/Canvas.svelte';
  import PathModal from './lib/components/PathModal.svelte';

  let paths = $state([]);
  let isPathModalOpen = $state(false);
  let selectedPathId = $state(null);
  let currentWaypoints = $state([]);
  let error = $state(null);

  onMount(async () => {
    try {
      paths = await api.getPaths();
    } catch (err) {
      error = err.message;
    }
  });

  $effect(() => {
    if (selectedPathId) {
      loadWaypoints(selectedPathId);
    }
  })

  async function loadWaypoints(pathId) {
    try {
      currentWaypoints = await api.getWaypoints(pathId);
    } catch (err) {
      error = err.message;
    }
  }

  function handlePathCreated(newPath) {
    paths = [...paths, newPath];
    selectedPathId = newPath.id; // Auto-select the newly created path
  }
</script>

<main class="app-container">
  {#if error}
    <div class="error-banner">{error}</div>
  {/if}

  <Sidebar
    bind:paths
    bind:selectedPathId
    bind:currentWaypoints
    bind:isPathModalOpen
    refreshWaypoints={loadWaypoints}
  />

  <PathModal
    bind:isOpen={isPathModalOpen}
    onPathCreated={handlePathCreated}
  />

  <Canvas
    {currentWaypoints}
    {selectedPathId}
  />
</main>

<style>
  /* Base structural styling. Using standard CSS variables for maintainability. */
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
