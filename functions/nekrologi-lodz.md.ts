// /nekrologi-lodz.md: Markdown copy of the obituary directory (see _lib/hubData.ts).
import { hubCopy } from './_lib/hubData'
import type { ObituaryEnv } from './_lib/obituaryApi'

export const onRequestGet = (ctx: { request: Request; env: ObituaryEnv }) => hubCopy(ctx, 'md')
