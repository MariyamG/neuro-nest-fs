import { useState, useEffect, useRef } from "react";
import {
  Card,
  Space,
  Typography,
  Button,
  message,
  List,
  Tag,
  Progress,
  Row,
  Col,
  Statistic,
  Avatar,
  Modal,
  Switch,
} from "antd";
import {
  CheckSquareOutlined,
  ClockCircleOutlined,
  BulbOutlined,
  CheckOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { VoiceTextInput } from "../../components/VoiceTextInput";
import { azureOpenAIService } from "../../services/azureOpenAIService";
import "./task.css";

const { Text, Title } = Typography;

export interface SubTask {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  priority: "high" | "medium" | "low";
  isCompleted: boolean;
}

export interface TaskBreakdown {
  mainTask: string;
  totalEstimatedMinutes: number;
  subTasks: SubTask[];
  insights: string;
}

export default function Task() {
  const [taskInput, setTaskInput] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [taskBreakdown, setTaskBreakdown] = useState<TaskBreakdown | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [focusMode, setFocusMode] = useState<{
    isActive: boolean;
    currentTaskId: string | null;
    timeRemaining: number;
    isPaused: boolean;
    isPreviewMode: boolean;
    isTimerCompleted: boolean;
    isTimerStarted: boolean;
  }>({
    isActive: false,
    currentTaskId: null,
    timeRemaining: 0,
    isPaused: false,
    isPreviewMode: false,
    isTimerCompleted: false,
    isTimerStarted: false,
  });

  const handleTaskAnalysis = async () => {
    if (!taskInput.trim()) {
      message.warning("Please enter a task description first");
      return;
    }

    setIsAnalyzing(true);
    try {
      const breakdown = await analyzeTaskWithAI(taskInput);
      setTaskBreakdown(breakdown);
      setCompletedTasks(new Set()); // Reset completed tasks
      message.success("Task breakdown generated successfully!");
    } catch (error) {
      console.error("Error analyzing task:", error);
      message.error("Failed to analyze task. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeTaskWithAI = async (taskDescription: string): Promise<TaskBreakdown> => {
    const prompt = `Analyze the following task and break it down into manageable sub-tasks with time estimates:

Task: "${taskDescription}"

Please provide a detailed breakdown in the following JSON format:
{
  "mainTask": "Brief title of the main task",
  "totalEstimatedMinutes": 0,
  "subTasks": [
    {
      "id": "unique_id",
      "title": "Sub-task title",
      "description": "Detailed description of what needs to be done",
      "estimatedMinutes": 0,
      "priority": "high|medium|low",
      "isCompleted": false
    }
  ],
  "insights": "Additional insights, tips, or considerations for completing this task effectively"
}

Guidelines:
- Break down the task into 3-8 logical sub-tasks
- Be realistic with time estimates (consider prep time, actual work, and potential breaks)
- Assign priorities based on dependencies and importance
- Provide actionable, specific sub-task descriptions
- Include helpful insights about task execution, potential challenges, or optimization tips
- Total estimated time should be the sum of all sub-task times

Respond only with valid JSON.`;

    try {
      const response = await azureOpenAIService.generateCompletion(prompt);
      const cleanedResponse = response.replace(/```json\n?|```\n?/g, "").trim();
      const breakdown = JSON.parse(cleanedResponse);

      // Validate and ensure proper structure
      if (!breakdown.subTasks || !Array.isArray(breakdown.subTasks)) {
        throw new Error("Invalid response structure");
      }

      // Ensure each sub-task has a unique ID
      breakdown.subTasks = breakdown.subTasks.map((task: Partial<SubTask>, index: number) => ({
        ...task,
        id: task.id || `task_${index + 1}`,
        isCompleted: false,
      }));

      return breakdown;
    } catch (error) {
      console.error("Error parsing AI response:", error);
      // Fallback breakdown
      return {
        mainTask: taskDescription,
        totalEstimatedMinutes: 60,
        subTasks: [
          {
            id: "task_1",
            title: "Plan and organize",
            description: "Break down the task and gather necessary resources",
            estimatedMinutes: 15,
            priority: "high",
            isCompleted: false,
          },
          {
            id: "task_2",
            title: "Execute main work",
            description: "Complete the core components of the task",
            estimatedMinutes: 35,
            priority: "high",
            isCompleted: false,
          },
          {
            id: "task_3",
            title: "Review and finalize",
            description: "Check work quality and make final adjustments",
            estimatedMinutes: 10,
            priority: "medium",
            isCompleted: false,
          },
        ],
        insights:
          "This is a basic breakdown. For better results, please check your Azure OpenAI configuration.",
      };
    }
  };

  const toggleTaskCompletion = (taskId: string) => {
    const newCompletedTasks = new Set(completedTasks);
    if (completedTasks.has(taskId)) {
      newCompletedTasks.delete(taskId);
    } else {
      newCompletedTasks.add(taskId);
    }
    setCompletedTasks(newCompletedTasks);
  };

  const deleteTask = (taskId: string) => {
    if (!taskBreakdown) return;

    const updatedSubTasks = taskBreakdown.subTasks.filter((task) => task.id !== taskId);
    const updatedTotalTime = updatedSubTasks.reduce(
      (total, task) => total + task.estimatedMinutes,
      0
    );

    setTaskBreakdown({
      ...taskBreakdown,
      subTasks: updatedSubTasks,
      totalEstimatedMinutes: updatedTotalTime,
    });

    const newCompletedTasks = new Set(completedTasks);
    newCompletedTasks.delete(taskId);
    setCompletedTasks(newCompletedTasks);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "red";
      case "medium":
        return "orange";
      case "low":
        return "green";
      default:
        return "blue";
    }
  };

  const getCompletionProgress = () => {
    if (!taskBreakdown || taskBreakdown.subTasks.length === 0) return 0;
    return (completedTasks.size / taskBreakdown.subTasks.length) * 100;
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  // Timer and Focus Mode Functions
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startFocusMode = (taskId: string) => {
    if (!taskBreakdown) return;

    const task = taskBreakdown.subTasks.find((t) => t.id === taskId);
    if (!task) return;

    setFocusMode({
      isActive: true,
      currentTaskId: taskId,
      timeRemaining: task.estimatedMinutes * 60, // Convert to seconds
      isPaused: false,
      isPreviewMode: false,
      isTimerCompleted: false,
      isTimerStarted: false,
    });
  };

  const startTimer = () => {
    setFocusMode((prev) => ({ ...prev, isTimerStarted: true }));

    // Start the timer
    timerRef.current = setInterval(() => {
      setFocusMode((prev) => {
        if (prev.isPaused || !prev.isActive || !prev.isTimerStarted) return prev;

        const newTimeRemaining = prev.timeRemaining - 1;

        if (newTimeRemaining <= 0) {
          // Timer finished - pause and show completion message
          clearInterval(timerRef.current!);
          message.success("🎉 Time's up! Ready to complete this task?");
          return {
            ...prev,
            timeRemaining: 0,
            isPaused: true,
            isTimerCompleted: true,
          };
        }

        return {
          ...prev,
          timeRemaining: newTimeRemaining,
        };
      });
    }, 1000);
  };

  const pauseFocusMode = () => {
    setFocusMode((prev) => ({ ...prev, isPaused: !prev.isPaused }));
  };

  const stopFocusMode = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setFocusMode({
      isActive: false,
      currentTaskId: null,
      timeRemaining: 0,
      isPaused: false,
      isPreviewMode: false,
      isTimerCompleted: false,
      isTimerStarted: false,
    });
  };

  const completeCurrentTask = () => {
    if (!focusMode.currentTaskId || !taskBreakdown) return;

    const taskId = focusMode.currentTaskId;

    // Mark current task as completed
    toggleTaskCompletion(taskId);

    // Find next incomplete task
    const currentIndex = taskBreakdown.subTasks.findIndex((t) => t.id === taskId);
    const nextTask = taskBreakdown.subTasks
      .slice(currentIndex + 1)
      .find((task) => !completedTasks.has(task.id));

    if (nextTask) {
      // Ask user if they want to continue to next task
      setTimeout(() => {
        message.success({
          content: `Task completed! Starting next task: ${nextTask.title}`,
          duration: 3,
        });
        startFocusMode(nextTask.id);
      }, 1000);
    } else {
      // All tasks completed
      setFocusMode({
        isActive: false,
        currentTaskId: null,
        timeRemaining: 0,
        isPaused: false,
        isPreviewMode: false,
        isTimerCompleted: false,
        isTimerStarted: false,
      });
      message.success("🎉 All tasks completed! Great work!");
    }
  };

  const skipToNextTask = () => {
    if (!focusMode.currentTaskId || !taskBreakdown) return;

    const currentIndex = taskBreakdown.subTasks.findIndex((t) => t.id === focusMode.currentTaskId);
    const nextTask = taskBreakdown.subTasks
      .slice(currentIndex + 1)
      .find((task) => !completedTasks.has(task.id));

    if (nextTask) {
      message.info(`Skipping to next task: ${nextTask.title}`);
      startFocusMode(nextTask.id);
    } else {
      setFocusMode({
        isActive: false,
        currentTaskId: null,
        timeRemaining: 0,
        isPaused: false,
        isPreviewMode: false,
        isTimerCompleted: false,
        isTimerStarted: false,
      });
      message.info("No more tasks to focus on!");
    }
  };

  const formatTimerDisplay = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const togglePreviewMode = (enabled: boolean) => {
    if (!taskBreakdown || !focusMode.currentTaskId) return;

    if (enabled) {
      // Start preview mode - set timer to 5 seconds
      setFocusMode((prev) => ({
        ...prev,
        isPreviewMode: true,
        timeRemaining: 5,
        isPaused: false,
      }));

      // Clear existing timer and start preview timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      timerRef.current = setInterval(() => {
        setFocusMode((prev) => {
          if (prev.isPaused || !prev.isActive || !prev.isPreviewMode) return prev;

          const newTimeRemaining = prev.timeRemaining - 1;

          if (newTimeRemaining <= 0) {
            clearInterval(timerRef.current!);
            message.success("🎉 Demo timer complete! Ready to finish this task?");
            return {
              ...prev,
              timeRemaining: 0,
              isPaused: true,
              isTimerCompleted: true,
            };
          }

          return {
            ...prev,
            timeRemaining: newTimeRemaining,
          };
        });
      }, 1000);

      message.info("Preview mode activated! Timer set to 5 seconds for demo.");
    } else {
      // Exit preview mode - restore original timer
      const currentTask = taskBreakdown.subTasks.find((t) => t.id === focusMode.currentTaskId);
      if (currentTask) {
        setFocusMode((prev) => ({
          ...prev,
          isPreviewMode: false,
          timeRemaining: currentTask.estimatedMinutes * 60,
          isPaused: false,
        }));

        // Restart normal timer
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }

        timerRef.current = setInterval(() => {
          setFocusMode((prev) => {
            if (prev.isPaused || !prev.isActive || prev.isPreviewMode) return prev;

            const newTimeRemaining = prev.timeRemaining - 1;

            if (newTimeRemaining <= 0) {
              clearInterval(timerRef.current!);
              message.success("🎉 Time's up! Ready to complete this task?");
              return {
                ...prev,
                timeRemaining: 0,
                isPaused: true,
                isTimerCompleted: true,
              };
            }

            return {
              ...prev,
              timeRemaining: newTimeRemaining,
            };
          });
        }, 1000);

        message.info("Preview mode disabled. Timer restored to original duration.");
      }
    }
  };

  return (
    <div className="task-container">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header Card */}
        <Card className="header-card">
          <div className="header-content">
            <div className="header-left">
              <Avatar size={48} icon={<CheckSquareOutlined />} className="header-avatar" />
              <div className="header-text">
                <Title level={2} className="header-title">
                  Task Breakdown
                </Title>
                <Text type="secondary" className="header-subtitle">
                  Break down complex tasks into manageable sub-tasks with AI-powered time estimates
                </Text>
              </div>
            </div>
          </div>
        </Card>

        {/* Task Input Card */}
        <Card className="task-input-card">
          <div className="card-header">
            <span className="card-icon">📝</span>
            <Title level={4} className="card-title">
              Describe Your Task
            </Title>
          </div>
          <Text type="secondary" style={{ marginBottom: 16, display: "block" }}>
            Use voice or text to describe what you need to accomplish
          </Text>

          <VoiceTextInput
            value={taskInput}
            onChange={setTaskInput}
            placeholder="Describe the task you want to break down (e.g., 'Prepare a presentation for next week's meeting' or 'Clean and organize my home office')"
            rows={4}
            maxLength={2000}
            showAnalyzeButton={true}
            analyzeButtonText="Break Down Task"
            isAnalyzing={isAnalyzing}
            onAnalyze={handleTaskAnalysis}
            buttonAlignment="flex-end"
            className="task-voice-input"
          />
        </Card>

        {taskBreakdown && (
          <>
            {/* Focus Mode Modal */}
            <Modal
              open={focusMode.isActive && !!focusMode.currentTaskId}
              onCancel={stopFocusMode}
              footer={null}
              centered
              width={600}
              className="focus-mode-modal"
              closable={false}
              maskClosable={false}
            >
              <div className="focus-mode-content">
                <div className="focus-mode-header">
                  <div className="focus-mode-info">
                    <Title level={2} className="focus-task-title">
                      🎯 Focus Mode
                    </Title>
                    <Text className="focus-current-task">
                      {taskBreakdown.subTasks.find((t) => t.id === focusMode.currentTaskId)?.title}
                    </Text>
                  </div>
                  <div className="preview-mode-toggle">
                    <Text className="preview-label">Demo Mode (5s)</Text>
                    <Switch
                      checked={focusMode.isPreviewMode}
                      onChange={togglePreviewMode}
                      size="default"
                    />
                  </div>
                </div>

                <div className="focus-timer-section">
                  <div className="timer-display">
                    {focusMode.isTimerCompleted
                      ? "00:00"
                      : formatTimerDisplay(focusMode.timeRemaining)}
                  </div>

                  {focusMode.isTimerCompleted && (
                    <div className="timer-completion-message">
                      <Text className="completion-text">
                        🎉 Timer Complete! Ready to mark this task as done?
                      </Text>
                    </div>
                  )}

                  <Progress
                    percent={(() => {
                      const currentTask = taskBreakdown.subTasks.find(
                        (t) => t.id === focusMode.currentTaskId
                      );
                      if (!currentTask) return 0;
                      const totalSeconds = currentTask.estimatedMinutes * 60;
                      const elapsedSeconds = totalSeconds - focusMode.timeRemaining;
                      return Math.round((elapsedSeconds / totalSeconds) * 100);
                    })()}
                    strokeColor="#52c41a"
                    trailColor="#f0f0f0"
                    strokeWidth={12}
                    showInfo={false}
                    className="focus-progress"
                  />

                  <div className="timer-controls">
                    {focusMode.isTimerCompleted ? (
                      // Show completion controls when timer finishes
                      <>
                        <Button
                          type="primary"
                          size="large"
                          onClick={completeCurrentTask}
                          className="complete-task-btn"
                        >
                          ✅ Complete & Continue
                        </Button>
                        <Button size="large" onClick={skipToNextTask} className="skip-task-btn">
                          ⏭️ Skip to Next
                        </Button>
                        <Button danger icon={<StopOutlined />} onClick={stopFocusMode} size="large">
                          Stop Focus
                        </Button>
                      </>
                    ) : !focusMode.isTimerStarted ? (
                      // Show start timer button when timer hasn't been started
                      <>
                        <Button
                          type="primary"
                          icon={<PlayCircleOutlined />}
                          onClick={startTimer}
                          size="large"
                          className="start-timer-btn"
                        >
                          🚀 Start Timer
                        </Button>
                        <Button danger icon={<StopOutlined />} onClick={stopFocusMode} size="large">
                          Cancel Focus
                        </Button>
                      </>
                    ) : (
                      // Show normal timer controls during countdown
                      <>
                        <Button
                          type="primary"
                          icon={
                            focusMode.isPaused ? <PlayCircleOutlined /> : <PauseCircleOutlined />
                          }
                          onClick={pauseFocusMode}
                          size="large"
                        >
                          {focusMode.isPaused ? "Resume" : "Pause"}
                        </Button>
                        <Button danger icon={<StopOutlined />} onClick={stopFocusMode} size="large">
                          Stop Focus
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Modal>

            <Card className="task-overview-card">
              <div className="card-header">
                <span className="card-icon">📊</span>
                <Title level={4} className="card-title">
                  Task Overview
                </Title>
              </div>
              <Row gutter={[16, 16]} justify="center">
                <Col xs={24} sm={12}>
                  <Statistic
                    title="Total Estimated Time"
                    value={formatTime(taskBreakdown.totalEstimatedMinutes)}
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <Statistic
                    title="Progress"
                    value={Math.round(getCompletionProgress())}
                    suffix="%"
                    prefix={<CheckOutlined />}
                  />
                </Col>
              </Row>

              <div style={{ marginTop: 16 }}>
                <Progress
                  percent={Math.round(getCompletionProgress())}
                  strokeColor={{
                    "0%": "#108ee9",
                    "100%": "#87d068",
                  }}
                />
              </div>
            </Card>

            {taskBreakdown.insights && (
              <Card
                title={
                  <Space>
                    <BulbOutlined />
                    AI Insights & Tips
                  </Space>
                }
                className="task-insights-card"
              >
                <Text>{taskBreakdown.insights}</Text>
              </Card>
            )}

            <Card
              title={
                <Space>
                  <CheckSquareOutlined />
                  {taskBreakdown.mainTask}
                </Space>
              }
              className="task-breakdown-card"
            >
              <List
                dataSource={taskBreakdown.subTasks}
                renderItem={(task) => (
                  <List.Item
                    className={`task-item ${completedTasks.has(task.id) ? "completed" : ""} ${
                      focusMode.isActive && focusMode.currentTaskId === task.id
                        ? "active-focus"
                        : ""
                    }`}
                    actions={[
                      !completedTasks.has(task.id) && !focusMode.isActive && (
                        <Button
                          type="default"
                          icon={<PlayCircleOutlined />}
                          onClick={() => startFocusMode(task.id)}
                          size="small"
                          className="focus-button"
                        >
                          Focus
                        </Button>
                      ),
                      <Button
                        type={completedTasks.has(task.id) ? "default" : "primary"}
                        icon={<CheckOutlined />}
                        onClick={() => toggleTaskCompletion(task.id)}
                        size="small"
                        disabled={focusMode.isActive && focusMode.currentTaskId !== task.id}
                      >
                        {completedTasks.has(task.id) ? "Undo" : "Done"}
                      </Button>,
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => deleteTask(task.id)}
                        size="small"
                        disabled={focusMode.isActive && focusMode.currentTaskId === task.id}
                      />,
                    ].filter(Boolean)}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <span className={completedTasks.has(task.id) ? "task-completed" : ""}>
                            {task.title}
                          </span>
                          <Tag color={getPriorityColor(task.priority)}>{task.priority}</Tag>
                          <Tag icon={<ClockCircleOutlined />}>
                            {formatTime(task.estimatedMinutes)}
                          </Tag>
                        </Space>
                      }
                      description={
                        <Text
                          type={completedTasks.has(task.id) ? "secondary" : undefined}
                          className={completedTasks.has(task.id) ? "task-completed" : ""}
                        >
                          {task.description}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </>
        )}
      </Space>
    </div>
  );
}
