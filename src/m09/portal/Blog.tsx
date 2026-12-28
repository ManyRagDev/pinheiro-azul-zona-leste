import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Calculator, ListChecks } from 'lucide-react'
import { contextLink } from '../routes'
import { articles, type Article } from './articles'
import family from './blog-bairros-familias.jpg'
import house from './blog-valorizar-imovel.jpg'
import meeting from './blog-compra-imovel.jpg'
import './blog.css'

const photos = {
  'blog-compra-imovel': meeting,
  'blog-bairros-familias': family,
  'blog-valorizar-imovel': house,
}

function CoverPhoto({ item, priority }: { item: Article; priority: boolean }) {
  return (
    <img
      src={photos[item.image]}
      alt=""
      width="1024"
      height="576"
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}

function Label({ item }: { item: Article }) {
  const words = [item.opening, ...item.sections.flat(), ...item.checklist]
    .join(' ')
    .split(/\s+/).length
  return (
    <span className="pz-tag">
      <b>{item.category}</b> {Math.ceil(words / 180)} min de leitura
    </span>
  )
}

function Tile({ item, lead = false }: { item: Article; lead?: boolean }) {
  const Title = lead ? 'h2' : 'h3'
  return (
    <a href={contextLink('/blog/' + item.slug)} className={lead ? 'pb-tile pb-lead' : 'pb-tile'}>
      <CoverPhoto item={item} priority={lead} />
      <div>
        <Label item={item} />
        <Title>{item.title}</Title>
        <p>{item.description}</p>
        <span className="pb-more">
          Ler artigo <ArrowRight size={19} />
        </span>
      </div>
    </a>
  )
}

function Recommendations({ except }: { except: Article }) {
  return (
    <section className="pb-other">
      <h2>Continue lendo</h2>
      <div>
        {articles
          .filter((a) => a !== except)
          .map((item) => (
            <Tile key={item.slug} item={item} />
          ))}
      </div>
    </section>
  )
}

function Simulator() {
  return (
    <a className="pz-sun" href={contextLink('/scanner', 'primeiro-imovel')}>
      <Calculator size={20} /> Simular minha compra <ArrowUpRight size={18} />
    </a>
  )
}

export function Blog({ article, scanner }: { article?: Article; scanner: boolean }) {
  if (!article)
    return (
      <main className="pz-wrap pb">
        <div className="pb-heading">
          <div>
            <span className="pz-tag">
              <BookOpen size={18} /> Blog Pinheiro Azul
            </span>
            <h1>Guias para morar melhor.</h1>
          </div>
          {scanner && <Simulator />}
        </div>
        <Tile item={articles[0]} lead />
        <Recommendations except={articles[0]} />
      </main>
    )
  const date = new Date(article.date + 'T12:00:00Z').toLocaleDateString('pt-BR', {
    dateStyle: 'long',
    timeZone: 'UTC',
  })
  return (
    <main className="pz-wrap pb">
      <a className="pb-back" href={contextLink('/blog')}>
        <ArrowLeft size={18} /> Voltar ao blog
      </a>
      <article>
        <header className="pb-article">
          <div>
            <Label item={article} />
            <h1>{article.title}</h1>
            <p>{article.description}</p>
            <small>
              Publicado em <time dateTime={article.date}>{date}</time> · Revisado em{' '}
              <time dateTime="2026-12-28">28/12/2026</time>
            </small>
          </div>
          <CoverPhoto item={article} priority />
        </header>
        <div className="pb-body">
          <div>
            <p className="pb-intro">{article.opening}</p>
            {article.sections.map(([heading, text], i) => (
              <section key={heading}>
                <h2>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  {heading}
                </h2>
                <p>{text}</p>
              </section>
            ))}
            {article.sources && (
              <div className="pb-sources">
                <strong>Para consultar</strong>
                {article.sources.map(([name, url]) => (
                  <a href={url} target="_blank" rel="noreferrer" key={url}>
                    {name} <ArrowUpRight size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <aside>
            <h2>
              <ListChecks size={28} /> Na prática
            </h2>
            {article.checklist.map((task) => (
              <label key={task}>
                <input type="checkbox" autoComplete="off" />
                {task}
              </label>
            ))}
            <small>As marcações ficam só nesta página.</small>
            {scanner && article === articles[0] && <Simulator />}
            <a className="pb-more" href={contextLink(article.next[1])}>
              {article.next[0]} <ArrowRight size={18} />
            </a>
          </aside>
        </div>
      </article>
      <Recommendations except={article} />
    </main>
  )
}
