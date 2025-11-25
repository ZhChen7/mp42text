/**
 * AI 文本总结服务
 * 使用 DeepSeek API 按照八层梳理模板进行深入分析
 * 模板：主旨→背景→问题→原因→影响→经验→对策→意义
 * 注意：仅使用 DeepSeek API，失败时直接报错
 */
class SummarizeService {
  constructor() {
    // DeepSeek API 配置
    this.deepseekApiKey = process.env.DEEPSEEK_API_KEY || '';
    this.deepseekModel = process.env.DEEPSEEK_MODEL || 'ep-20250217140125-tgqp5';
    this.deepseekUrl = process.env.DEEPSEEK_API_URL || 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
    
    // 中文停用词
    this.stopwords = new Set([
      '的', '一', '是', '在', '不', '了', '有', '和', '人', '这', '中', '大', '为', '上'
    ]);
  }

  /**
   * 使用 DeepSeek API 进行八层梳理分析（必须成功，失败直接抛出错误）
   */
  async summarizeWithDeepSeek(text) {
    if (!text || text.length < 50) {
      throw new Error('文本过短，无法进行总结（至少需要50个字符）');
    }

    const truncatedText = text.substring(0, 8000);

    const prompt = `请按照以下八层梳理模板对文本进行深入全面的分析，并以JSON格式返回结果（必须是有效的JSON）：

文本内容：
${truncatedText}

请按照以下结构返回JSON（每个字段提供详细、具体的分析）：
{
  "mainThesis": "【主旨论点/中心思想】用一句话提炼核心观点，30字以内，说明材料想表达什么",
  "background": "【背景/现状】介绍事件发生的时代背景、行业/区域现状、事件起因。100-200字",
  "problems": ["问题1：具体的管理问题或制度漏洞", "问题2：观念不足或认知滞后", "问题3：技术短板或资源不足", "问题4", "问题5"],
  "causes": ["原因1：主体能力不足", "原因2：体制机制不完善", "原因3：资源配置不合理", "原因4：技术手段落后", "原因5：社会认知滞后"],
  "impacts": "【影响/后果】分析问题对群众生活、政府治理、行业发展、安全、生态等多维度的影响。100-200字。若是正面案例，分析其积极意义。",
  "successExperience": ["做法1：创新举措或创新机制", "做法2：完善的管理制度", "做法3：协同治理的体现", "做法4：技术应用或服务模式创新", "做法5"],
  "suggestions": [
    "【建议1】政策目的：[核心目标]  重点措施：[措施列表]  推进方式：[部门和机制]  预期效果：[量化成果]",
    "【建议2】政策目的：[核心目标]  重点措施：[措施列表]  推进方式：[部门和机制]  预期效果：[量化成果]",
    "【建议3】政策目的：[核心目标]  重点措施：[措施列表]  推进方式：[部门和机制]  预期效果：[量化成果]",
    "【建议4】政策目的：[核心目标]  重点措施：[措施列表]  推进方式：[部门和机制]  预期效果：[量化成果]",
    "【建议5】政策目的：[核心目标]  重点措施：[措施列表]  推进方式：[部门和机制]  预期效果：[量化成果]"
  ],
  "significance": "【价值意义/启示】提炼报道给我们的启示，阐述对治理现代化、人本理念、高质量发展、创新驱动、协同共治的重要意义。100-200字。"
}

要求说明：
- mainThesis：准确、精炼，体现文章核心思想和政策导向
- background：清楚交代时代背景、现状和问题的起因
- problems：至少5个具体、明确的问题，可涵盖管理、制度、观念、技术、资源等维度
- causes：分析表层和深层原因，至少5个
- impacts：分析多维度影响（民生、治理、安全、生态、行业等）
- successExperience：如有正面案例，提炼创新做法、管理机制、技术应用等；如无则提出可能的方向
- suggestions：【升级要求】必须采用四层结构化格式，每条建议100-150字，需包含四个要素（从问题找对策，逻辑严谨）：
  ★ 政策目的：体现国家治理理念、改革方向、中央重大决策精神，深入阐述为什么要这样做（创新驱动、绿色发展、共建共治、人民至上等）
  ★ 重点措施：列举2-3条具体、可执行、层次清晰的措施（涉及法律完善、制度创新、机制建设、技术应用、资金投入、队伍建设等维度）
  ★ 推进方式：明确实施机制、牵头部门、相关部门、协同关系、工作机制、时间安排（如\"由X部门牵头，会同Y、Z部门，建立联动机制，建立定期评估制度\"）
  ★ 预期效果：量化或具体描述预期成果、达成时间、覆盖范围、效果指标（如\"实现X目标、效率提升X%、覆盖Y群体、2年内完成\"）
  要求：每条建议都是一个完整的政策建议，逻辑自洽、层次分明、专业严谨、充满政策高度和执行力，完全符合国考/省考申论写法
- significance：突出政策导向，强调启示和意义，可从治理现代化、人本理念、高质量发展等角度阐述
- 必须返回有效JSON，不要加Markdown标记`;

    console.log('正在调用 DeepSeek API 进行八层梳理分析...');

    const response = await fetch(this.deepseekUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.deepseekApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.deepseekModel,
        messages: [
          {
            role: 'system',
            content: '你是一个精通八层梳理模板的专业政策分析助手。你擅长深度分析：主旨、背景、问题、原因、影响、经验、对策、意义。特别在【对策建议】上，你能生成有政策高度、有执行细节、有逻辑链条的建议——每条建议都包含：政策目的（为什么）、重点措施（做什么）、推进方式（谁来做、怎么协同）、预期效果（会怎样）。你的分析读起来专业、深刻、有内容，完全符合国考/省考申论的写法标准。请以JSON格式返回详细、具体的分析结果。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API 请求失败: ${response.status} ${response.statusText}`);
    }

    let data;
    try {
      data = await response.json();
    } catch (e) {
      throw new Error(`DeepSeek API 返回不可解析的响应: ${e.message}`);
    }

    if (!data.choices || data.choices.length === 0) {
      throw new Error('DeepSeek API 返回空结果');
    }

    const content = data.choices[0].message.content;
    console.log('📝 DeepSeek 返回的内容长度:', content.length);
    
    let result;
    try {
      result = JSON.parse(content);
      console.log('✅ JSON 解析成功');
    } catch (e) {
      console.log('尝试从内容中提取 JSON...');
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          result = JSON.parse(jsonMatch[0]);
          console.log('✅ 从内容中提取 JSON 成功');
        } catch (e2) {
          throw new Error(`无法解析 DeepSeek API 返回的 JSON: ${e2.message}`);
        }
      } else {
        throw new Error(`DeepSeek API 返回无效的 JSON 格式: ${content.substring(0, 300)}`);
      }
    }

    console.log('✓ DeepSeek API 八层梳理分析成功');
    console.log('获取数据字段数:', Object.keys(result).length);

    return {
      success: true,
      mainThesis: result.mainThesis || '',
      background: result.background || '',
      problems: result.problems || [],
      causes: result.causes || [],
      impacts: result.impacts || '',
      successExperience: result.successExperience || [],
      suggestions: result.suggestions || [],
      significance: result.significance || '',
      wordCount: text.length,
      sentenceCount: this.splitSentences(text).length,
      source: 'deepseek'
    };
  }

  

  /**
   * 生成文本摘要（仅使用 DeepSeek API）
   */
  async summarize(text) {
    try {
      if (!text || text.trim().length === 0) {
        throw new Error('文本不能为空');
      }
      if (!this.deepseekApiKey) {
        throw new Error('DeepSeek API 未配置');
      }

      return await this.summarizeWithDeepSeek(text);
    } catch (error) {
      console.error('DeepSeek 总结失败:', error);
      throw error;
    }
  }

  /**
   * 将文本分割成句子
   */
  splitSentences(text) {
    const chineseSentences = text.split(/[。！？\n]/);
    
    let allSentences = [];
    for (let sent of chineseSentences) {
      sent = sent.trim();
      if (sent.length > 0) {
        if (sent.includes('.') || sent.includes('!') || sent.includes('?')) {
          allSentences = allSentences.concat(
            sent.split(/[.!?]+/).filter(s => s.trim().length > 0)
          );
        } else {
          allSentences.push(sent);
        }
      }
    }

    return allSentences
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  /**
   * 检查 API 是否可用
   */
  async checkAPIAvailable() {
    return !!this.deepseekApiKey;
  }
}

export default new SummarizeService();
