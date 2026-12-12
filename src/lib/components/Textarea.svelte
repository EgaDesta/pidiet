<script lang="ts">
	let {
		label = '',
		value = $bindable<string>(''),
		placeholder = '',
		rows = 4,
		maxlength = undefined
	}: {
		label?: string;
		value?: string;
		placeholder?: string;
		rows?: number;
		maxlength?: number;
	} = $props();
</script>

<label class="block">
	{#if label}
		<span class="mb-1.5 block text-sm font-medium text-ink">{label}</span>
	{/if}
	<textarea
		bind:value
		{placeholder}
		{rows}
		{maxlength}
		class="w-full resize-none rounded-btn border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none"
	></textarea>
</label>
