/**
 * 站点基路径。
 *
 * GitHub Pages 的项目站点部署在 `/scientific-agent-skills-cn/` 子路径下，
 * 因此所有内部链接都要带上该前缀。本地开发与根路径部署时前缀为空字符串，
 * `BASE` 为 `/`。
 *
 * 归一化规则：始终以 `/` 开头并结尾，调用方可直接拼接相对路径，例如
 * `` `${BASE}skills/astropy/` ``。
 */
const trimmed = (process.env.BASE_PATH ?? "").replace(/^\/+|\/+$/g, "");

export const BASE = trimmed ? `/${trimmed}/` : "/";

/**
 * 站点对外绝对地址（用于 canonical、Open Graph、sitemap）。
 * 默认只给域名 + 仓库路径以外的根；BASE_PATH 的子路径由 pageUrl 拼接，
 * 因此这里不要把子路径写进来，否则会拼出两遍。可用环境变量 `SITE_URL` 覆盖
 *（自定义域名部署时设置，例如 `https://example.com`）。
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://bbylw.github.io").replace(/\/+$/, "");

/** 把站点内路径（如 `skills/astropy/` 或 `/skills/astropy/`）拼成绝对 URL */
export function pageUrl(p: string): string {
  return SITE_URL + BASE + p.replace(/^\/+/, "");
}
