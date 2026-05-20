import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { UpdateAnswerDto } from './dto/update-answer.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { profile } from 'console';
import { UpdateQuestionDto } from './dto/update-question.dto';
@Injectable()
export class ForumService {
  constructor(private prisma: PrismaService) {}

  //for the role badge
  private userSelect = {
    id: true,
    name: true,
    role: true,
    
    farmerProfile :{
        select: { profilePicture: true,farmName: true }
    },
    expertProfile: {
        select: { profilePicture: true, specialization: true }
    },
  };

    async createQuestion( userId: string,dto: CreateQuestionDto) {
       return this.prisma.forumQuestion.create({
            data: {
                title: dto.title,
                body: dto.body,
                images: dto.images?? [],// If images is undefined, it will default to an empty array
                tags: dto.tags?? [],
                askedById: userId,
            },
            include: {askedBy: {
                select: this.userSelect,
            },
        }
     }); 
    }


      async getAllQuestions(tag?: string, search?: string) {
    return this.prisma.forumQuestion.findMany({
      where: {
        ...(tag ? { tags: { has: tag } } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { body: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        askedBy: { select: this.userSelect },
        _count: {
          select: { answers: true }, // show answer count without loading all answers
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

   async getOneQuestion(questionId: string) {
    const question = await this.prisma.forumQuestion.findUnique({
      where: { id: questionId },
      include: {
        askedBy: { select: this.userSelect },
        answers: {
          include: {
            answeredBy: { select: this.userSelect },
            likes: true,
            comments: {
              include: {
                user: { select: this.userSelect },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!question) throw new NotFoundException('Question not found');

    // increment view count — fire and forget
    this.prisma.forumQuestion.update({
      where: { id: questionId },
      data: { views: { increment: 1 } },
    }).catch(err => console.error('View count update failed:', err));

    return question;
  }

  async updateQuestion(
    userId: string,
    questionId: string,
    dto: UpdateQuestionDto,
  ) {
    const question = await this.prisma.forumQuestion.findUnique({
      where: { id: questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    // only the author can update
    if (question.askedById !== userId) {
      throw new ForbiddenException('You can only update your own questions');
    }

    return this.prisma.forumQuestion.update({
      where: { id: questionId },
      data: {
        title: dto.title,
        body: dto.body,
        images: dto.images,
        tags: dto.tags,
      },
      include: {
        askedBy: { select: this.userSelect },
      },
    });
  }

  async deleteQuestion(userId: string, questionId: string, userRole: string) {
    const question = await this.prisma.forumQuestion.findUnique({
      where: { id: questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    // author or admin can delete
    if (question.askedById !== userId && userRole !== 'Admin') {
      throw new ForbiddenException('You can only delete your own questions');
    }

    // cascade delete handles answers, likes, comments automatically
    return this.prisma.forumQuestion.delete({ where: { id: questionId } });
  }

  

  //Answers
  
  async createAnswer(
    userId: string,
    questionId: string,
    dto: CreateAnswerDto,
  ) {
    // check question exists
    const question = await this.prisma.forumQuestion.findUnique({
      where: { id: questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    // prevent answering own question
    if (question.askedById === userId) {
      throw new BadRequestException(
        'You cannot answer your own question',
      );
    }

    return this.prisma.forumAnswer.create({
      data: {
        body: dto.body,
        images: dto.images ?? [],
        questionId,
        answeredById: userId,
      },
      include: {
        answeredBy: { select: this.userSelect },
      },
    });
  }


  async updateAnswer(
    userId: string,
    answerId: string,
    dto: UpdateAnswerDto,
  ) {
    const answer = await this.prisma.forumAnswer.findUnique({
      where: { id: answerId },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    if (answer.answeredById !== userId) {
      throw new ForbiddenException('You can only update your own answers');
    }

    return this.prisma.forumAnswer.update({
      where: { id: answerId },
      data: {
        body: dto.body,
        images: dto.images,
        isEdited: true, // mark as edited automatically
      },
      include: {
        answeredBy: { select: this.userSelect },
      },
    });
  }


  async deleteAnswer(userId: string, answerId: string, userRole: string) {
    const answer = await this.prisma.forumAnswer.findUnique({
      where: { id: answerId },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    if (answer.answeredById !== userId && userRole !== 'Admin') {
      throw new ForbiddenException('You can only delete your own answers');
    }

    return this.prisma.forumAnswer.delete({ where: { id: answerId } });
  }

  // ═══════════════════════════════════════════════════════════
  // LIKES
  // ═══════════════════════════════════════════════════════════

  async toggleLike(userId: string, answerId: string) {

    // check answer exists
    const answer = await this.prisma.forumAnswer.findUnique({
      where: { id: answerId },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    // prevent liking own answer
    if (answer.answeredById === userId) {
      throw new BadRequestException('You cannot like your own answer');
    }

    // check if already liked
    const existingLike = await this.prisma.forumAnswerLike.findUnique({
      where: {
        answerId_userId: { answerId, userId },
      },
    });

    if (existingLike) {
      // unlike — remove the like
      await this.prisma.forumAnswerLike.delete({
        where: {
          answerId_userId: { answerId, userId },
        },
      });
      return { message: 'Answer unliked', liked: false };
    }

    // like — add the like
    await this.prisma.forumAnswerLike.create({
      data: { answerId, userId },
    });
    return { message: 'Answer liked', liked: true };
  }

  // ═══════════════════════════════════════════════════════════
  // COMMENTS
  // ═══════════════════════════════════════════════════════════

  async createComment(
    userId: string,
    answerId: string,
    dto: CreateCommentDto,
  ) {
    // check answer exists
    const answer = await this.prisma.forumAnswer.findUnique({
      where: { id: answerId },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    return this.prisma.forumAnswerComment.create({
      data: {
        body: dto.body,
        answerId,
        userId,
      },
      include: {
        user: { select: this.userSelect },
      },
    });
  }

  async deleteComment(
    userId: string,
    commentId: string,
    userRole: string,
  ) {
    const comment = await this.prisma.forumAnswerComment.findUnique({
      where: { id: commentId },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.userId !== userId && userRole !== 'Admin') {
      throw new ForbiddenException('You can only delete your own comments');
    }

    return this.prisma.forumAnswerComment.delete({
      where: { id: commentId },
    });
  }

  // ── get my questions ───────────────────────────────────────
  async getMyQuestions(userId: string) {
    return this.prisma.forumQuestion.findMany({
      where: { askedById: userId },
      include: {
        _count: { select: { answers: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── get my answers ─────────────────────────────────────────
  async getMyAnswers(userId: string) {
    return this.prisma.forumAnswer.findMany({
      where: { answeredById: userId },
      include: {
        question: { select: { id: true, title: true } },
        likes: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
};


