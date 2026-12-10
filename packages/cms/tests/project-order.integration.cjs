const assert = require('node:assert/strict');
const { createStrapi } = require('@strapi/strapi');
const { parse, print } = require('graphql');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
if (process.env.DATABASE_CLIENT !== 'sqlite' || ![os.tmpdir(), '/tmp'].some(dir => fs.realpathSync(process.cwd()).startsWith(fs.realpathSync(dir) + path.sep))) throw new Error('Run only inside an isolated temporary SQLite CMS copy');
const web = path.resolve(__dirname, '../../web/src/graphql');
const docsSource = process.env.TEST_PROJECT_QUERY || path.join(web, 'projects.graphql');
const source = parse(fs.readFileSync(docsSource, 'utf8'));
const fragments = parse(fs.readFileSync(path.join(web, 'fragments.graphql'), 'utf8'));
const operation = source.definitions.find(d => d.kind === 'OperationDefinition' && d.name.value === 'GetAllProjects');
const needed = new Set(['ProjectCardFields', 'MediaFields', 'TechnologyFields', 'TagFields']);
const definitions = [...source.definitions, ...fragments.definitions].filter(d => d.kind === 'FragmentDefinition' && needed.has(d.name.value));
const queryText = print({ kind: 'Document', definitions: [operation, ...definitions] });
(async () => {
 const app = createStrapi({ appDir: process.cwd(), distDir: process.cwd() + '/dist' });
 await app.start();
 try {
  const uid = 'api::project.project';
  const docs = app.documents(uid);
  const made = [];
  for (let i = 0; i < 3; i++) made.push(await docs.create({ data: { title: `Project ${i}`, slug: `project-${i}`, sortOrder: i }, status: 'published' }));
  await docs.update({ documentId: made[0].documentId, data: { title: 'Draft change' } });
  const token = await app.service('admin::api-token').create({name:'integration',type:'full-access',lifespan:null});
  const query = async () => {
   const response = await fetch(`http://127.0.0.1:${process.env.PORT}/graphql`, { method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${token.accessKey}`}, body:JSON.stringify({query:queryText}) });
   const result = await response.json(); assert.equal(result.errors, undefined, JSON.stringify(result)); return result.data.projects;
  };
  assert.deepEqual((await query()).map(p=>p.slug), ['project-0','project-1','project-2']);
  await app.plugin('sortable-entries').service('service').updateSortOrder({ uid, sortedDocumentIds:[made[2].documentId,made[1].documentId,made[0].documentId] });
  const result = await query();
  assert.deepEqual(result.map(p=>p.slug), ['project-2','project-1','project-0']);
  assert.equal(result.find(p => p.slug === 'project-0').title, 'Project 0');
  const draft = await docs.findOne({documentId:made[0].documentId});
  assert.equal(draft.title,'Draft change'); assert.equal(draft.sortOrder,2);
  console.log('PASS: GraphQL reorder and draft/published isolation');
 } finally { await app.destroy(); }
})().catch(e=>{console.error(e);process.exitCode=1});
