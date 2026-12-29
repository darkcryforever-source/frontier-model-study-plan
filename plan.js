// The study plan as data. Task ids are what saved progress is keyed on:
// change wording freely, but never reuse or renumber an id.
(() => {
  const a = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const arxiv = (id, text) => a(`https://arxiv.org/abs/${id}`, text);
  const raschka = (dir, text) => a(`https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/${dir}`, text);
  const config = (repo, text) => a(`https://huggingface.co/${repo}/blob/main/config.json`, text);
  const slides = (n) => `https://github.com/stanford-cs336/lectures/blob/main/lecture_${n}.pdf`;
  const trace = (n) => `https://cs336.stanford.edu/lectures/?trace=lecture_${n}`;
  const cs336 = a('https://cs336.stanford.edu', 'CS336');
  const videos = a('https://www.youtube.com/watch?v=JuoVZkPBiKk&list=PLoROMvodv4rMqXOcazWaTUHhq-yembLCV', 'recordings');
  const assignment = a('https://github.com/stanford-cs336/assignment1-basics', 'Assignment 1');

  window.PLAN = {
    defaultStart: '2027-01-04',
    hoursPerWeek: 10,
    phases: [
      {
        id: 'p1', title: 'Neural network basics',
        intro: `Follows Andrej Karpathy’s ${a('https://github.com/karpathy/nn-zero-to-hero', 'Neural Networks: Zero to Hero')}. Lectures 5 and 6 are skipped on purpose.`,
        weeks: [
          { id: 'w1', title: 'Backpropagation', study: [
            ['w1s1', `Watch ${a('https://www.youtube.com/watch?v=VMj-3S1tku0', 'lecture 1')}, then close it`],
          ], build: [
            ['w1b1', 'Install <code>uv</code> in Ubuntu on WSL2, add PyTorch, and check that <code>torch.cuda.is_available()</code> returns <code>True</code>'],
            ['w1b2', 'Write the automatic differentiation engine from a blank file'],
            ['w1b3', 'Check its gradients against PyTorch'],
            ['w1b4', 'Write half a page on how backpropagation works, from memory'],
          ] },
          { id: 'w2', title: 'First language models', study: [
            ['w2s1', `Watch ${a('https://www.youtube.com/watch?v=PaCmpygFfXo', 'lecture 2')}`],
            ['w2s2', `Watch ${a('https://youtu.be/TCH_1BHY58I', 'lecture 3')}`],
          ], build: [
            ['w2b1', 'Build a bigram model'],
            ['w2b2', 'Build a small neural network that generates names'],
          ] },
          { id: 'w3', title: 'Deeper networks', study: [
            ['w3s1', `Watch ${a('https://youtu.be/P6sfmUTpUmc', 'lecture 4')} on activations, gradients and normalization`],
            ['w3s2', `Read ${arxiv('1512.03385', 'ResNet')} for residual connections`],
          ], build: [
            ['w3b1', 'Make last week’s network deeper'],
            ['w3b2', 'Add normalization and compare training with and without it'],
          ] },
          { id: 'w4', title: 'A small GPT', study: [
            ['w4s1', `Watch ${a('https://www.youtube.com/watch?v=kCc8FmEb1nY', 'lecture 7')} on building GPT`],
            ['w4s2', `Read ${arxiv('1706.03762', 'Attention Is All You Need')} for background`],
          ], build: [
            ['w4b1', 'Build a small GPT and train it on Shakespeare'],
            ['w4b2', 'Rewrite it from a blank file'],
          ] },
        ],
        gate: [
          ['g1a', 'I can write the GPT from a blank file with no reference'],
          ['g1b', 'I can state the shape of every tensor in the attention block'],
        ],
      },
      {
        id: 'p2', title: 'A complete language model',
        intro: `Stanford’s ${cs336}, lectures 1–4 and 10 (${videos}), plus ${assignment}. The OpenWebText runs and leaderboard are skipped.`,
        weeks: [
          { id: 'w5', title: 'Tokenizer training', study: [
            ['w5s1', `Watch Karpathy’s ${a('https://www.youtube.com/watch?v=zduSFxRajkE', 'lecture 8')} on tokenizers`],
            ['w5s2', `CS336 ${a(trace('01'), 'lecture 1')}: overview and tokenization`],
          ], build: [
            ['w5b1', 'Set up the Assignment 1 repo and see its tests fail'],
            ['w5b2', 'Write byte-pair encoding training'],
            ['w5b3', 'Pass <code>test_train_bpe.py</code>'],
          ] },
          { id: 'w6', title: 'Tokenizer encoding', study: [
            ['w6s1', `CS336 ${a(trace('02'), 'lecture 2')}: PyTorch and resource accounting`],
          ], build: [
            ['w6b1', 'Write encoding and decoding'],
            ['w6b2', 'Pass <code>test_tokenizer.py</code>'],
            ['w6b3', 'Train on TinyStories, reading the file in chunks to stay within WSL2’s memory'],
          ] },
          { id: 'w7', title: 'Transformer parts', study: [
            ['w7s1', `CS336 ${a(slides('03'), 'lecture 3')}: architectures`],
          ], build: [
            ['w7b1', 'Write RMSNorm'],
            ['w7b2', 'Write SwiGLU'],
            ['w7b3', 'Write RoPE'],
          ] },
          { id: 'w8', title: 'The full transformer', study: [
          ], build: [
            ['w8b1', 'Write multi-head attention, then the transformer block'],
            ['w8b2', 'Assemble the model and pass <code>test_model.py</code>'],
            ['w8b3', 'Work out its parameter count by hand, then compare with the code'],
          ] },
          { id: 'w9', title: 'Loss and optimizer', study: [
            ['w9s1', `CS336 ${a(slides('04'), 'lecture 4')}: attention alternatives and mixture of experts`],
          ], build: [
            ['w9b1', 'Write the loss and gradient clipping, and pass <code>test_nn_utils.py</code>'],
            ['w9b2', 'Write AdamW and the learning rate schedule, and pass <code>test_optimizer.py</code>'],
          ] },
          { id: 'w10', title: 'Training run', study: [
          ], build: [
            ['w10b1', 'Write data loading and checkpoints, and pass <code>test_data.py</code> and <code>test_serialization.py</code>'],
            ['w10b2', 'Write the training loop'],
            ['w10b3', 'Time the first 200 steps and work out how long the full run will take'],
            ['w10b4', 'Train on TinyStories and generate some stories'],
          ] },
          { id: 'w11', title: 'First real config', study: [
            ['w11s1', `CS336 ${a(trace('10'), 'lecture 10')}: inference, and why generating is limited by memory speed`],
          ], build: [
            ['w11b1', 'Remove position encoding, retrain, and compare the learning curves'],
            ['w11b2', `Work out the parameters and cache size of ${config('Qwen/Qwen3-8B', 'Qwen3-8B')} from its config, and record them under <a href="#numbers">My numbers</a>`],
          ] },
        ],
        gate: [
          ['g2a', 'All course tests pass'],
          ['g2b', 'The model writes readable stories with a validation loss of 1.45 or lower'],
          ['g2c', 'My hand-calculated parameter count matches my code exactly'],
          ['g2d', 'My parameter count for Qwen3-8B is exact, and I can state its cache size per token'],
        ],
      },
      {
        id: 'p3', title: 'Frontier upgrades',
        intro: 'Each week changes one part of the Phase 2 model. The proof is that two ways of computing the same thing give equal numbers, checked in 64-bit precision with <code>torch.allclose</code>.',
        weeks: [
          { id: 'w12', title: 'KV cache and GQA', study: [
            ['w12s1', `After trying it myself, compare with Raschka’s ${raschka('03_kv-cache', 'KV cache')} and ${raschka('04_gqa', 'GQA')}`],
          ], build: [
            ['w12b1', 'Build the KV cache'],
            ['w12b2', 'Build grouped-query attention'],
          ], proof: [
            ['w12p1', 'Outputs with and without the cache are equal'],
            ['w12p2', 'GQA shrinks the cache by the ratio I calculated'],
          ] },
          { id: 'w13', title: 'Sliding-window attention', study: [
            ['w13s1', `Read ${arxiv('2309.00071', 'YaRN')} on stretching RoPE to longer contexts`],
            ['w13s2', 'Look up QK-Norm'],
          ], build: [
            ['w13b1', `Build sliding-window attention, then compare with ${raschka('06_swa', 'Raschka’s')}`],
          ], proof: [
            ['w13p1', 'The cache stops growing once the window is full'],
            ['w13p2', 'Outputs match a full pass with a windowed mask'],
          ] },
          { id: 'w14', title: 'MLA: compression and RoPE', study: [
            ['w14s1', `Read the MLA sections of the ${arxiv('2405.04434', 'DeepSeek V2 paper')}`],
            ['w14s2', `Use Raschka’s ${raschka('05_mla', 'MLA code')} as a warm-up only: it leaves out the RoPE part`],
          ], build: [
            ['w14b1', 'Compress keys and values into one small vector'],
            ['w14b2', 'Add the separate RoPE part'],
          ], proof: [
            ['w14p1', 'The model trains'],
            ['w14p2', 'The cache holds only the compressed vector and the shared RoPE key'],
          ] },
          { id: 'w15', title: 'MLA: direct generation', study: [
          ], build: [
            ['w15b1', 'Generate directly from the compressed cache, without rebuilding full keys and values'],
          ], proof: [
            ['w15p1', 'The direct version and the rebuild version give equal outputs'],
          ] },
          { id: 'w16', title: 'Mixture of experts', study: [
            ['w16s1', `Read about shared experts and load balancing in the DeepSeek ${arxiv('2405.04434', 'V2')} and ${arxiv('2412.19437', 'V3')} papers`],
            ['w16s2', `Read ${arxiv('2601.18089', 'LatentMoE')} on half-width experts`],
          ], build: [
            ['w16b1', `Build expert routing with shared experts, then compare with ${raschka('07_moe', 'Raschka’s simpler version')}`],
            ['w16b2', 'Add load balancing'],
            ['w16b3', 'Add half-width “latent” experts'],
          ], proof: [
            ['w16p1', 'Total and active parameters match my calculation'],
            ['w16p2', 'I’ve logged how often each expert is used, with and without balancing'],
          ] },
          { id: 'w17', title: 'Basic linear attention', long: true, study: [
            ['w17s1', `Read ${arxiv('2006.16236', 'Transformers are RNNs')}`],
          ], build: [
            ['w17b1', 'Write the version that handles all tokens at once'],
            ['w17b2', 'Write the version that handles one token at a time'],
          ], proof: [
            ['w17p1', 'Both versions give equal outputs'],
            ['w17p2', 'Memory stays the same size at any length'],
          ] },
          { id: 'w18', title: 'Gated DeltaNet', long: true, study: [
            ['w18s1', `Read ${arxiv('2412.06464', 'Gated Delta Networks')} and Raschka’s ${raschka('08_deltanet', 'notes')}`],
          ], build: [
            ['w18b1', 'Build Gated DeltaNet as a simple loop over tokens'],
            ['w18b2', 'Train a model with three linear layers for every full one'],
          ], proof: [
            ['w18p1', 'Processing a text in pieces, carrying the memory forward, equals processing it whole'],
          ] },
        ],
        gate: [
          ['g3a', 'Every proof in this phase passes'],
          ['g3b', 'I’ve filled in every row of <a href="#tradeoffs">Upgrade trade-offs</a>'],
          ['g3c', `From DeepSeek V3’s ${config('deepseek-ai/DeepSeek-V3', 'config')} alone, my total and active parameters are within 5%, and I can state its cache size per token`],
        ],
      },
      {
        id: 'p4', title: 'Reading frontier models',
        intro: 'Start each model with its config and record <a href="#numbers">my own numbers</a>. Only then read the report and write a one-page breakdown.',
        weeks: [
          { id: 'w19', title: 'DeepSeek V2 and V3', study: [
            ['w19s1', `Read the ${arxiv('2405.04434', 'DeepSeek V2 report')}`],
            ['w19s2', `Read the ${arxiv('2412.19437', 'DeepSeek V3 report')}, especially multi-token prediction and FP8`],
          ], build: [
            ['w19b1', `Record my numbers for V2 from its ${config('deepseek-ai/DeepSeek-V2', 'config')} before reading`],
            ['w19b2', 'Write the V2 breakdown. Its cache is 93% smaller than DeepSeek 67B’s, but counting stored values gives a smaller cut. Where does the rest come from?'],
            ['w19b3', 'Write the V3 breakdown. Why is it listed as both 671B and 685B?'],
          ] },
          { id: 'w20', title: 'GLM-5 practice test', study: [
            ['w20s1', `Read Raschka’s ${raschka('09_dsa', 'DeepSeek Sparse Attention')} notes`],
            ['w20s2', `Read the ${arxiv('2602.15763', 'GLM-5 report')}, after the test`],
          ], build: [
            ['w20b1', `Take all four goal tests from its ${config('zai-org/GLM-5', 'config')} alone`],
            ['w20b2', 'Write the breakdown. What does sparse attention save, and what does it leave unchanged?'],
          ] },
          { id: 'w21', title: 'DeepSeek V4 Pro', long: true, study: [
            ['w21s1', `Read the ${arxiv('2606.19348', 'DeepSeek V4 report')}`],
            ['w21s2', `Read ${arxiv('2512.24880', 'mHC')} on its residual connections`],
          ], build: [
            ['w21b1', `Record my numbers from its ${config('deepseek-ai/DeepSeek-V4-Pro', 'config')} before reading`],
            ['w21b2', 'Write the breakdown. Which part of its memory is fixed, and which part grows?'],
          ] },
          { id: 'w22', title: 'Kimi K3', long: true, study: [
            ['w22s1', `Read the ${arxiv('2607.24653', 'Kimi K3 report')}, including Attention Residuals`],
            ['w22s2', `Skim ${a('https://huggingface.co/moonshotai/Kimi-K3/blob/main/modeling_kimi_linear.py', '<code>modeling_kimi_linear.py</code>')}`],
          ], build: [
            ['w22b1', `Record my numbers from its ${config('moonshotai/Kimi-K3', 'config')} before reading`],
            ['w22b2', 'Write the breakdown. What does each full-attention layer still cache, now that it has no position encoding?'],
          ] },
          { id: 'w23', title: 'Final test', study: [
            ['w23s1', 'Go back over my weak spots'],
          ], build: [
            ['w23b1', `Have a reviewer pick a model I haven’t studied from the ${a('https://sebastianraschka.com/llm-architecture-gallery/', 'LLM Architecture Gallery')} and give me only its config`],
            ['w23b2', 'Take the four goal tests without help'],
          ] },
        ],
        gate: [
          ['g4a', 'Config: I explained every architecture field in its <code>config.json</code>'],
          ['g4b', 'Parameters: my total and active counts are within 5% of the published figures'],
          ['g4c', 'Memory: I worked out what it needs for its context, as a fixed part plus a part that grows with each token, at a stated precision'],
          ['g4d', 'Attention: I explained how it differs from standard multi-head attention, and what the lab gave up to get there'],
        ],
      },
    ],

    // Published sizes in billions of parameters. `active: null` means every parameter is always active.
    models: [
      { id: 'qwen3', name: 'Qwen3-8B', week: 'w11', total: 8.19073536, active: null, exact: true },
      { id: 'dsv3', name: 'DeepSeek V3', week: 'w19', when: 'Phase 3 gate', total: 671, active: 37 },
      { id: 'dsv2', name: 'DeepSeek V2', week: 'w19', total: 236, active: 21 },
      { id: 'glm5', name: 'GLM-5', week: 'w20', total: 744, active: 40 },
      { id: 'dsv4', name: 'DeepSeek V4 Pro', week: 'w21', total: 1600, active: 49 },
      { id: 'k3', name: 'Kimi K3', week: 'w22', total: 2800, active: 104 },
      { id: 'final', name: 'Final test model', week: 'w23', custom: true },
    ],

    upgrades: [
      { id: 'kv', name: 'KV cache', week: 'w12' },
      { id: 'gqa', name: 'Grouped-query attention', week: 'w12' },
      { id: 'swa', name: 'Sliding-window attention', week: 'w13' },
      { id: 'mla', name: 'Multi-head latent attention', week: 'w14' },
      { id: 'moe', name: 'Mixture of experts', week: 'w16' },
      { id: 'lin', name: 'Linear attention', week: 'w17' },
      { id: 'gdn', name: 'Gated DeltaNet', week: 'w18' },
    ],

    fields: [
      { week: 'w11', where: 'every model', names: ['hidden_size', 'intermediate_size', 'num_hidden_layers', 'vocab_size', 'tie_word_embeddings'] },
      { week: 'w12', where: 'Qwen3-8B', names: ['num_attention_heads', 'num_key_value_heads', 'head_dim'] },
      { week: 'w13', where: 'DeepSeek V4 Pro', names: ['sliding_window', 'rope_theta', 'rope_scaling'] },
      { week: 'w14', where: 'DeepSeek V2 and V3, GLM-5, Kimi K3', names: ['q_lora_rank', 'kv_lora_rank', 'qk_nope_head_dim', 'qk_rope_head_dim', 'v_head_dim'] },
      { week: 'w16', where: 'DeepSeek V2 and V3, GLM-5', names: ['n_routed_experts', 'n_shared_experts', 'num_experts_per_tok', 'moe_intermediate_size', 'first_k_dense_replace'] },
      { week: 'w19', where: 'DeepSeek V3', names: ['num_nextn_predict_layers', 'quantization_config'] },
      { week: 'w20', where: 'GLM-5, DeepSeek V4 Pro', names: ['index_topk', 'index_n_heads', 'index_head_dim'] },
      { week: 'w21', where: 'DeepSeek V4 Pro', names: ['compress_ratios', 'hc_mult', 'num_hash_layers', 'expert_dtype'] },
      { week: 'w22', where: 'Kimi K3', names: ['linear_attn_config', 'routed_expert_hidden_size', 'attn_res_block_size', 'mla_use_nope'] },
    ],
  };
})();
