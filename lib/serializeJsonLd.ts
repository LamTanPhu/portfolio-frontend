// JSON.stringify leaves `<` as is, so a title containing `</script>` would end the tag.
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
