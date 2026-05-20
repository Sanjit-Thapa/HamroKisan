import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ForumService } from './forum.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { UpdateAnswerDto } from './dto/update-answer.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  // ═══════════════════════════════════════════════════════════
  // QUESTIONS
  // ═══════════════════════════════════════════════════════════

  // Public — anyone can browse questions
  @Get('questions')
  getAllQuestions(
    @Query('tag') tag?: string,
    @Query('search') search?: string,
  ) {
    return this.forumService.getAllQuestions(tag, search);
  }

  // Public — anyone can view a question
  @Get('questions/:questionId')
  getOneQuestion(@Param('questionId') questionId: string) {
    return this.forumService.getOneQuestion(questionId);
  }

  // Auth — logged in user views own questions
  @Get('my/questions')
  @UseGuards(JwtAuthGuard)
  getMyQuestions(@Req() req) {
    return this.forumService.getMyQuestions(req.user.id);
  }

  // Auth — any logged in user can ask
  @Post('questions')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @Roles(Role.Farmer) // Only users with 'Farmer' or 'Expert' roles can ask questions, ensuring that only authorized users can create new questions in the forum, which helps maintain the quality and relevance of the content while preventing unauthorized access to question creation functionalities
  createQuestion(@Req() req, @Body() dto: CreateQuestionDto) {
    return this.forumService.createQuestion(req.user.id, dto);
  }

  // Auth — only author can update
  @Patch('questions/:questionId')
  @UseGuards(JwtAuthGuard)
  updateQuestion(
    @Param('questionId') questionId: string,
    @Req() req,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.forumService.updateQuestion(req.user.id, questionId, dto);
  }

  // Auth — author or admin can delete
  @Delete('questions/:questionId')
  @UseGuards(JwtAuthGuard)
  deleteQuestion(
    @Param('questionId') questionId: string,
    @Req() req,
  ) {
    return this.forumService.deleteQuestion(
      req.user.id,
      questionId,
      req.user.role,
    );
  }

  // ═══════════════════════════════════════════════════════════
  // ANSWERS
  // ═══════════════════════════════════════════════════════════

  // Auth — logged in user views own answers
  @Get('my/answers')
  @UseGuards(JwtAuthGuard)
  getMyAnswers(@Req() req) {
    return this.forumService.getMyAnswers(req.user.id);
  }

  // Auth — any logged in user can answer
  @Post('questions/:questionId/answers')
  @UseGuards(JwtAuthGuard)
  @Roles(Role.Farmer, Role.Expert) // Only users with 'Farmer' or 'Expert' roles can answer questions
  createAnswer(
    @Param('questionId') questionId: string,
    @Req() req,
    @Body() dto: CreateAnswerDto,
  ) {
    return this.forumService.createAnswer(req.user.id, questionId, dto);
  }

  // Auth — only author can update their answer
  @Patch('answers/:answerId')
  @UseGuards(JwtAuthGuard)
  updateAnswer(
    @Param('answerId') answerId: string,
    @Req() req,
    @Body() dto: UpdateAnswerDto,
  ) {
    return this.forumService.updateAnswer(req.user.id, answerId, dto);
  }

  // Auth — author or admin can delete
  @Delete('answers/:answerId')
  @UseGuards(JwtAuthGuard)
  deleteAnswer(
    @Param('answerId') answerId: string,
    @Req() req,
  ) {
    return this.forumService.deleteAnswer(
      req.user.id,
      answerId,
      req.user.role,
    );
  }

  // ═══════════════════════════════════════════════════════════
  // LIKES
  // ═══════════════════════════════════════════════════════════

  // Auth — toggle like on an answer
  @Post('answers/:answerId/like')
  @UseGuards(JwtAuthGuard)
  toggleLike(
    @Param('answerId') answerId: string,
    @Req() req,
  ) {
    return this.forumService.toggleLike(req.user.id, answerId);
  }

  // ═══════════════════════════════════════════════════════════
  // COMMENTS
  // ═══════════════════════════════════════════════════════════

  // Auth — any logged in user can comment
  @Post('answers/:answerId/comments')
  @UseGuards(JwtAuthGuard)
  createComment(
    @Param('answerId') answerId: string,
    @Req() req,
    @Body() dto: CreateCommentDto,
  ) {
    return this.forumService.createComment(req.user.id, answerId, dto);
  }

  // Auth — author or admin can delete comment
  @Delete('comments/:commentId')
  @UseGuards(JwtAuthGuard)
  deleteComment(
    @Param('commentId') commentId: string,
    @Req() req,
  ) {
    return this.forumService.deleteComment(
      req.user.id,
      commentId,
      req.user.role,
    );
  }
}