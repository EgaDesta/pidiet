<script lang="ts">
	let {
		label = '',
		value = $bindable<string | number>(''),
		type = 'text',
		placeholder = '',
		suffix = '',
		min = undefined,
		max = undefined,
		step = undefined,
		inputmode = undefined
	}: {
		label?: string;
		value?: string | number;
		type?: 'text' | 'number' | 'tel' | 'date' | 'time';
		placeholder?: string;
		suffix?: string;
		min?: number;
		max?: number;
		step?: number;
		inputmode?: 'text' | 'numeric' | 'decimal';
	} = $props();
</script>

<label class="block">
	{#if label}
		<span class="mb-1.5 block text-sm font-medium text-ink">{label}</span>
	{/if}
	<div class="relative">
		<input
			{type}
			bind:value
			{placeholder}
			{min}
			{max}
			{step}
			{inputmode}
			class={[
				'h-12 w-full rounded-btn border border-line bg-surface px-4 text-base text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none',
				suffix ? 'pr-12' : ''
			].join(' ')}
		/>
		{#if suffix}
			<span
				class="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-muted"
			>
				{suffix}
			</span>
		{/if}
	</div>
</label>
