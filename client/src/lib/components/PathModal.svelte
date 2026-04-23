<script>
  import api from '../api.js';

  let {
    isOpen = $bindable(false),
    onPathCreated
  } = $props();

  let name = $state('');
  let description = $state('');
  let isSubmitting = $state(false);
  let dialog = $state();

  $effect(() => {
    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    isSubmitting = true;

    try {
      const newPath = await api.createPath({ name, description });
      onPathCreated(newPath);
      close();
    } catch (err) {
      alert(err.message);
    } finally {
      isSubmitting = false;
    }
  }

  function close() {
    name = '';
    description = '';
    isOpen = false;
  }
</script>

<dialog class="modal" bind:this={dialog} onclick={(e) => e.target === e.currentTarget && close()}>
  <div class="modal-content">
    <h2>New Scenario</h2>
    <form onsubmit={handleSubmit}>
      <div class="field">
        <label for="name">Path Name</label>
        <input id="name" type="text" bind:value={name} placeholder="e.g., Main Rail" required />
      </div>
      <div class="field">
        <label for="desc">Description</label>
        <textarea id="desc" bind:value={description} placeholder="Describe the movement..."></textarea>
      </div>
      <div class="actions">
        <button type="button" class="btn-secondary" onclick={close}>Cancel</button>
        <button type="submit" class="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create'}
        </button>
      </div>
    </form>
  </div>
</dialog>

<style>
</style>
