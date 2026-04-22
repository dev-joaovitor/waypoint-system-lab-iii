<script>
  import api from '../api.js';
  import { Plus, Trash2 } from 'lucide-svelte';

  let {
    paths = [],
    selectedPathId = $bindable(null),
    currentWaypoints = $bindable([]),
    isPathModalOpen = $bindable(false),
    refreshWaypoints,
  } = $props();

  let newX = $state(0);
  let newY = $state(0);
  let newDuration = $state(1000);

  $effect(() => {
    if (paths.length) {
      selectedPathId = paths[0]?.id
    }
  })

  async function handleAddWaypoint() {
    if (!selectedPathId) return;

    const sortOrder = currentWaypoints.length + 1;

    try {
      const created = await api.createWaypoint({
        path_id: selectedPathId,
        x: newX,
        y: newY,
        duration_ms: newDuration,
        sort_order: sortOrder
      });

      currentWaypoints = [...currentWaypoints, created];
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDeleteWaypoint(id) {
    try {
      await api.deleteWaypoint(id);
      await refreshWaypoints(selectedPathId);
    } catch (err) {
      console.error(err);
    }
  }
</script>

<aside class="sidebar">
  <h2>Scenario Config</h2>

  <div class="form-group">
    <label for="path-select">Active Path</label>
    <select id="path-select" bind:value={selectedPathId}>
      <option value={null}>-- Select a Path --</option>
      {#each paths as path}
        <option value={path.id}>{path.name}</option>
      {/each}
    </select>
  </div>

  {#if !selectedPathId}
  <button onclick={() => isPathModalOpen = true}>+ New Path</button>
  {/if}

  {#if selectedPathId}
    <div class="add-point-card">
      <h3>Add Waypoint</h3>
      <div class="input-list">
        <label>
          X
          <input type="number" bind:value={newX} placeholder="X Pos" />
        </label>
        <label>
          Y
          <input type="number" bind:value={newY} placeholder="Y Pos" />
        </label>
        <label>
          Duration (ms)
          <input type="number" bind:value={newDuration} placeholder="Duration (ms)" />
        </label>
      </div>
      <button class="btn-primary" onclick={handleAddWaypoint}>
        <Plus size={16} /> Add Point
      </button>
    </div>

    <div class="waypoint-list">
      {#each currentWaypoints as wp (wp.id)}
        <div class="waypoint-item">
          <span>P{wp.sort_order}: ({wp.x}, {wp.y}) - {wp.duration_ms}ms</span>
          <button class="btn-icon" onclick={() => handleDeleteWaypoint(wp.id)}>
            <Trash2 size={16} color="#ff4444" />
          </button>
        </div>
      {/each}
    </div>
  {/if}
</aside>

<style>
  .sidebar {
    max-width: 300px;
    background: #222;
    padding: 1rem;
    border-right: 1px solid #333;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow-y: auto;
  }
  .input-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  input, select { background: #111; color: white; border: 1px solid #444; padding: 0.5rem; }
  .waypoint-item { display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: #333; margin-bottom: 0.5rem; border-radius: 4px; }
  .btn-primary { display: flex; align-items: center; gap: 0.5rem; background: #4caf50; color: white; border: none; padding: 0.5rem; cursor: pointer; width: 100%; justify-content: center; }
  .btn-icon { background: transparent; border: none; cursor: pointer; }
</style>

