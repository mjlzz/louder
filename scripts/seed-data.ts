import { addScene } from '../src/lib/db/scenes'

const sampleScenes = [
  {
    title: '处理客户投诉',
    category: '客户沟通',
    difficulty: 3,
    description: '客户因产品延迟交付情绪激动，要求退款并投诉',
    background: '你是客服主管，需要安抚客户情绪并提供解决方案',
    key_challenges: ['情绪管理', '方案提供', '确认需求'],
    evaluation_focus: ['共情表达', '解决方案', '语气控制'],
    support_modes: ['single', 'dialogue'],
    ai_persona: {
      role: '愤怒的客户',
      initial_emotion: 8,
      triggers: ['忽视情绪', '推卸责任'],
      calm_factors: ['真诚道歉', '具体方案', '额外补偿']
    },
    tags: ['投诉', '客服', '情绪化', '解决方案']
  },
  {
    title: '项目进度汇报',
    category: '职场汇报',
    difficulty: 2,
    description: '向上级汇报项目当前进度，包括遇到的问题和解决方案',
    background: '周会上需要简明扼要地汇报你负责的项目',
    key_challenges: ['结构化表达', '重点突出', '时间控制'],
    evaluation_focus: ['逻辑结构', '信息完整性', '简洁性'],
    support_modes: ['single'],
    tags: ['汇报', '职场', '项目管理']
  },
  {
    title: '面试自我介绍',
    category: '面试应答',
    difficulty: 2,
    description: '3分钟自我介绍，突出个人优势和岗位匹配度',
    background: '你正在面试心仪的岗位，需要给面试官留下深刻印象',
    key_challenges: ['突出亮点', '匹配岗位', '控制时长'],
    evaluation_focus: ['个人特色', '相关性', '表达自信'],
    support_modes: ['single', 'dialogue'],
    tags: ['面试', '自我介绍', '求职']
  },
  {
    title: '团队冲突调解',
    category: '冲突处理',
    difficulty: 4,
    description: '两名团队成员因工作分配产生矛盾，作为leader需要调解',
    background: '你是team leader，需要公平处理并维护团队和谐',
    key_challenges: ['中立立场', '倾听双方', '提出方案'],
    evaluation_focus: ['公平性', '沟通技巧', '解决方案'],
    support_modes: ['dialogue'],
    ai_persona: {
      role: '不满的团队成员A',
      emotion: 6,
      concerns: ['工作量不均', '不被重视']
    },
    tags: ['冲突', '领导力', '调解']
  },
  {
    title: '产品演示推介',
    category: '演讲分享',
    difficulty: 3,
    description: '向潜在客户演示产品核心功能和价值',
    background: '你是销售代表，有10分钟时间展示产品',
    key_challenges: ['突出价值', '激发兴趣', '应对质疑'],
    evaluation_focus: ['说服力', '清晰度', '互动性'],
    support_modes: ['single', 'dialogue'],
    tags: ['演示', '销售', '产品']
  }
]

async function main() {
  console.log('🌱 开始导入示例场景...\n')

  for (const scene of sampleScenes) {
    await addScene(scene)
  }

  console.log(`\n✅ 成功导入 ${sampleScenes.length} 个场景！`)
}

main().catch(console.error)

