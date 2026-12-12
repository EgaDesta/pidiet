<script lang="ts">
	import { fly } from 'svelte/transition';
	import { toast } from '../stores/toast';
</script>

{#if $toast}
	<div
		class="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4"
		in:fly={{ y: 16, duration: 200 }}
		out:fly={{ y: 16, duration: 150 }}
	>
		<div
			class="pointer-events-auto flex max-w-md items-center gap-2 rounded-chip border border-line bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lift"
			role="status"
			aria-live="polite"
		>
			<span aria-hidden="true">{$toast.kind === 'success' ? 'ðŸ’•' : 'ðŸŒ¸'}</span>
			<span>{$toast.message}</span>
		</div>
	</div>
{/if}

