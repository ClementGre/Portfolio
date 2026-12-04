import type { PostMeta } from './usePortfolio'

/** Every public post, newest first, without bodies. */
export function usePosts() {
  return useAsyncData('posts:list', async () => {
    const posts = await queryCollection('posts')
      .select(...POST_LIST_FIELDS)
      .order('date', 'DESC')
      .all()
    return (posts as unknown as PostMeta[]).filter(p => p.visibility === 'public')
  }, { default: () => [] as PostMeta[] })
}
