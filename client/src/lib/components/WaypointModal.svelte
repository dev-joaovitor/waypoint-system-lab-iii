<script>
  import api from '../api.js';

  let {
    waypoint_data = {
      path_id,
      x,
      y,
      sort_order,
      duration_ms,
    },
    isOpen = $bindable(false),
    onWaypointSubmitted
  } = $props();

  let isUpdate = $derived(!!waypoint_data.id);
  let duration_ms = $derived(waypoint_data.duration_ms ?? '');
  let isSubmitting = $state(false);

  let dialog = $state();

  $effect(() => {
    const notNumberRegex = /[^0-9]/g;

    if (notNumberRegex.test(duration_ms)) {
      duration_ms = duration_ms.replace(notNumberRegex, '');
    }
  });

  $effect(() => {
    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  });

  async function handleSubmit(e) {
    e.preventDefault();

    if (!waypoint_data.path_id) return;

    isSubmitting = true;

    try {
      const data = {...waypoint_data, duration_ms};
      let newWaypoint;

      if (isUpdate) {
        newWaypoint = await api.updateWaypoint(waypoint_data.id, data)
      } else {
        newWaypoint = await api.createWaypoint(data);
      }
      onWaypointSubmitted(newWaypoint);

      close();
    } catch (err) {
      alert(err.message);
    } finally {
      isSubmitting = false;
    }
  }

  function close() {
    duration_ms = waypoint_data.duration_ms ?? '';
    isOpen = false;
  }
</script>

<dialog class="modal" bind:this={dialog} onclick={(e) => e.target === e.currentTarget && close()}>
  <div class="modal-content">
    <h2>{isUpdate ? "Update" : "New"} Waypoint ({waypoint_data.x}, {waypoint_data.y})</h2>
    <form onsubmit={handleSubmit}>
      <div class="field">
        <label for="name">Duration (ms)</label>
        <input
          id="duration"
          type="text"
          bind:value={duration_ms}
          placeholder="e.g. 500"
          numeric
          required
        />
      </div>
      <div class="actions">
        <button type="button" class="btn-secondary" onclick={close}>Cancel</button>
        {#if isUpdate}
          <button type="submit" class="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update'}
          </button>
        {:else}
          <button type="submit" class="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
        {/if}
      </div>
    </form>
  </div>
</dialog>

<style>
</style>
