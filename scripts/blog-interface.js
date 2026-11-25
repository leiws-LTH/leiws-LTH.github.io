/* global hexo */
'use strict'

hexo.extend.filter.register('template_locals', locals => {
  if (locals.page.__index) locals.page.aside = false
  return locals
})

// Extend Butterfly's rendered markup while letting the theme own navigation and widgets.
hexo.extend.filter.register('after_render:html', (html, locals) => {
  const { config, page, path } = locals
  const escapeHtml = hexo.extend.helper.get('escape_html')
  const urlFor = value => hexo.extend.helper.get('url_for').call(locals, value)
  const home = urlFor('/')
  const currentPath = urlFor(path)

  html = html.replace(/<a class="site-page" href="([^"]+)"/g, (link, href) => {
    if (currentPath === href) return `${link} aria-current="page"`
    if (href !== home && href.endsWith('/') && currentPath.startsWith(href)) {
      return `${link} aria-current="location"`
    }
    return link
  })

  html = html.replace(
    /<span class="site-page social-icon search">(.*?)<\/span><\/span>/,
    '<button class="site-page social-icon search" type="button" aria-label="搜索文章">$1</span></button>'
  ).replace(
    /(<div id="toggle-menu">)<span class="site-page">(.*?)<\/span>/,
    '$1<button class="site-page" type="button" aria-label="打开导航菜单">$2</button>'
  )

  if (page.type === '404') {
    return html.replace(
      /(<div class="error_subtitle">[^<]*<\/div>)/,
      `$1<a class="blog-button blog-button-primary error-home" href="${escapeHtml(home)}">返回首页</a>`
    )
  }

  if (!page.__index) return html

  const archives = escapeHtml(urlFor(`${config.archive_dir}/`))
  const categories = locals.site.categories.sort('name', 1).toArray()
  const directory = categories.map(item => `<li>
    <a href="${escapeHtml(urlFor(item.path))}"><span>${escapeHtml(item.name)}/</span><small>${item.length}</small></a>
  </li>`).join('')
  const author = escapeHtml(config.author)

  return html.replace(
    /(<div id="site-info">)(<h1 id="site-title">.*?<\/h1>)/,
    `$1<div class="masthead-copy">
      <a class="byline" href="${escapeHtml(urlFor('about/'))}">@${author}</a>
      $2<p class="masthead-subtitle">${escapeHtml(config.subtitle || config.description)}</p>
    </div>
    <nav class="directory" aria-label="文章分类">
      <a class="directory-root" href="${archives}">~/posts/</a>
      <ul>${directory}</ul>
      <div class="directory-links"><a href="${escapeHtml(urlFor('atom.xml'))}">RSS</a>
      <a href="${escapeHtml(locals.theme.aside.card_author.button.link)}">GitHub</a></div>
    </nav>`
  ).replace(
    '<div class="recent-post-items">',
    `<div class="blog-section-heading">
      <h2>文章索引 <small>${locals.site.posts.length} 篇</small></h2>
      <a href="${archives}">全部归档</a>
    </div><div class="recent-post-items">`
  )
})
