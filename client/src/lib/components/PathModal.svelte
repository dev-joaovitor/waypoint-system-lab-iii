<script>
  import api from '../api.js';

  let { isOpen = $bindable(), onPathCreated } = $props();

  let name = $state('');
  let description = $state('');
  let isSubmitting = $state(false);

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

{#if isOpen}
  <div class="modal-backdrop" onclick={close} role="presentation">
    <div class="modal-content" onclick={e => e.stopPropagation()} role="dialog">
      <h2>Create New Scenario</h2>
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
            {isSubmitting ? 'Creating...' : 'Create Path'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  .modal-content {
    background: #222;
    padding: 2rem;
    border-radius: 8px;
    width: 100%;
    max-width: 400px;
    border: 1px solid #333;
  }
  .field { margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.5rem; }
  input, textarea { background: #111; color: white; border: 1px solid #444; padding: 0.6rem; border-radius: 4px; }
  .actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
  .btn-secondary { background: transparent; color: #888; border: none; cursor: pointer; }
  .btn-primary { background: #00ffcc; color: #000; border: none; padding: 0.6rem 1.2rem; border-radius: 4px; font-weight: bold; cursor: pointer; }
</style>
