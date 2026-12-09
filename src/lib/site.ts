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
